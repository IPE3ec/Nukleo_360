import json
import base64
import ipaddress
import mimetypes
import os
import re
import shutil
import shlex
import subprocess
import time
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from datetime import date, datetime, timedelta, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import parse_qs, quote, urlsplit


APP_ROOT = Path(__file__).resolve().parent
COMPANY_ROOT = Path(os.environ["ALMA_COMPANY_ROOT"]).expanduser().resolve() if os.environ.get("ALMA_COMPANY_ROOT") else None
DISTRIBUTOR_PRICE_ROOT = Path.home() / "Descargas" / "Tecnoglobal Importadora Quito - Guayaquil" / "PRECIOS DISTRIBUIDORES"
CLIENTES_PDFS_ROOT = Path.home() / "server-projects" / "clientes-pdfs" / "CLIENTES"
PRODUCT_CATALOG_FILE = APP_ROOT / "data" / "tecnoglobal-products.json"
ALLOWED_EXTENSIONS = {
    ".doc", ".docx", ".gif", ".jpeg", ".jpg", ".mp4", ".pdf", ".png",
    ".ppt", ".pptx", ".webp", ".xls", ".xlsm", ".xlsx",
}
INLINE_EXTENSIONS = {".gif", ".jpeg", ".jpg", ".mp4", ".pdf", ".png", ".webp"}
PROFORMA_TERMS = ("proforma", "cotizacion", "presupuesto")

# Base de datos de clientes migrada (PostgreSQL local en Termux)
PG_CLIENTES_SOCKET = str(Path.home() / "pg_socket")
PG_CLIENTES_PORT = 5433
PG_CLIENTES_DB = "clientes"
PG_CLIENTES_USER = "postgres"


def run_shell(command, timeout=30, env=None):
    try:
        result = subprocess.run(
            command,
            shell=True,
            executable="/data/data/com.termux/files/usr/bin/bash",
            capture_output=True,
            text=True,
            timeout=timeout,
            env=env or os.environ.copy(),
        )
        return {
            "exitCode": result.returncode,
            "stdout": result.stdout[-2000000:],
            "stderr": result.stderr[-2000000:],
        }
    except subprocess.TimeoutExpired as error:
        return {
            "exitCode": 124,
            "stdout": str(error.stdout or "")[-2000000:],
            "stderr": "Comando detenido por superar el tiempo límite.",
        }
    except OSError as error:
        return {"exitCode": 127, "stdout": "", "stderr": str(error)}


def pg_clientes_exec(sql, params=None):
    """Ejecuta una consulta SQL en la base de datos clientes (sin filas de retorno)."""
    import tempfile
    env = os.environ.copy()
    env["PGHOST"] = PG_CLIENTES_SOCKET
    env["PGPORT"] = str(PG_CLIENTES_PORT)
    env["PGUSER"] = PG_CLIENTES_USER
    env["PGDATABASE"] = PG_CLIENTES_DB
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", suffix=".sql", delete=False, dir=str(Path.home())) as f:
            f.write(sql)
            tmp_path = f.name
        cmd = f"psql -t -A -v ON_ERROR_STOP=1 -f {shlex.quote(tmp_path)}"
        return run_shell(cmd, timeout=30, env=env)
    finally:
        if tmp_path:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass


def pg_clientes_query(sql, params=None):
    """Ejecuta una consulta SELECT y devuelve filas como lista de diccionarios usando JSON."""
    import tempfile
    env = os.environ.copy()
    env["PGHOST"] = PG_CLIENTES_SOCKET
    env["PGPORT"] = str(PG_CLIENTES_PORT)
    env["PGUSER"] = PG_CLIENTES_USER
    env["PGDATABASE"] = PG_CLIENTES_DB
    json_sql = f"SELECT coalesce(json_agg(row_to_json(t)), '[]'::json) FROM ({sql}) t"
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", suffix=".sql", delete=False, dir=str(Path.home())) as f:
            f.write(json_sql)
            tmp_path = f.name
        cmd = f"psql -t -A -f {shlex.quote(tmp_path)}"
        result = run_shell(cmd, timeout=30, env=env)
        if result["exitCode"] != 0:
            return {"error": result.get("stderr", "Error de consulta")}
        output = (result.get("stdout") or "").strip()
        if not output or output == "null":
            return []
        try:
            return json.loads(output)
        except json.JSONDecodeError as e:
            return {"error": f"No se pudo parsear el JSON: {str(e)}. Output: {output[:200]}"}
    finally:
        if tmp_path:
            try:
                os.unlink(tmp_path)
            except OSError:
                pass


def read_battery_status():
    battery = {"level": None, "status": "desconocido", "temperature": None, "voltage": None, "health": None}
    try:
        result = run_shell("termux-battery-status 2>/dev/null", timeout=5)
        if result["exitCode"] == 0:
            parsed = json.loads(result["stdout"])
            battery["level"] = parsed.get("percentage")
            battery["status"] = parsed.get("status")
            battery["temperature"] = parsed.get("temperature")
            battery["voltage"] = parsed.get("voltage")
            battery["health"] = parsed.get("health")
            return battery
    except (json.JSONDecodeError, OSError):
        pass

    base = Path("/sys/class/power_supply")
    if base.exists():
        try:
            supplies = base.iterdir()
            for supply in supplies:
                try:
                    values = {item.name: item.read_text().strip() for item in supply.iterdir() if item.is_file()}
                except OSError:
                    continue
                if "capacity" in values:
                    try:
                        battery["level"] = int(values["capacity"])
                    except ValueError:
                        pass
                if "status" in values:
                    battery["status"] = values["status"].lower()
                if "temp" in values:
                    try:
                        battery["temperature"] = int(values["temp"]) / 10
                    except ValueError:
                        pass
                if "health" in values:
                    battery["health"] = values["health"]
        except OSError:
            battery["status"] = "no disponible"
    return battery


def read_temperatures():
    temperatures = []
    base = Path("/sys/class/thermal")
    if not base.exists():
        return temperatures
    for zone in sorted(base.glob("thermal_zone*")):
        try:
            temperature = int((zone / "temp").read_text().strip()) / 1000
            label = (zone / "type").read_text().strip() if (zone / "type").exists() else zone.name
            temperatures.append({"label": label, "celsius": round(temperature, 1)})
        except (OSError, ValueError):
            continue
    return temperatures


def read_uptime_seconds():
    try:
        return int(float(Path("/proc/uptime").read_text().split()[0]))
    except (OSError, ValueError, IndexError):
        return None


def read_memory():
    memory = {"total": None, "available": None, "used": None}
    try:
        values = {}
        for line in Path("/proc/meminfo").read_text().splitlines():
            parts = line.split()
            if len(parts) >= 2:
                values[parts[0].rstrip(":")] = int(parts[1])
        memory["total"] = values.get("MemTotal")
        memory["available"] = values.get("MemAvailable")
        if memory["total"] is not None and memory["available"] is not None:
            memory["used"] = memory["total"] - memory["available"]
    except (OSError, ValueError):
        pass
    return memory


def read_storage():
    try:
        usage = shutil.disk_usage(str(Path.home()))
        return {"total": usage.total, "used": usage.used, "free": usage.free}
    except OSError:
        return {"total": None, "used": None, "free": None}


def read_listening_ports():
    ports = set()
    for raw_port in (os.environ.get("NUCLEO_LISTENING_PORTS") or "").split(","):
        if raw_port.strip().isdigit():
            ports.add(int(raw_port.strip()))
    ports.add(8765)
    result = run_shell("ss -ltn 2>/dev/null || netstat -ltn 2>/dev/null", timeout=5)
    for line in result["stdout"].splitlines():
        for word in line.split():
            if ":" not in word:
                continue
            port = word.rsplit(":", 1)[-1]
            if port.isdigit():
                ports.add(int(port))

    for proc_file in (Path("/proc/net/tcp"), Path("/proc/net/tcp6")):
        try:
            for line in proc_file.read_text().splitlines()[1:]:
                parts = line.split()
                if len(parts) < 4 or parts[3] != "0A":
                    continue
                port_hex = parts[1].rsplit(":", 1)[-1]
                try:
                    ports.add(int(port_hex, 16))
                except ValueError:
                    continue
        except (OSError, ValueError):
            continue

    # Probe known service ports actively to confirm they are reachable
    known_ports = [8765, 8000, 8001, 8100, 11434, 3100]
    interfaces = ["127.0.0.1"]
    try:
        import socket
        hostname = socket.gethostname()
        try:
            interfaces.append(socket.gethostbyname(hostname))
        except OSError:
            pass
    except ImportError:
        pass
    # Get all local IPs (e.g. Tailscale 100.x.x.x) to probe services bound there
    try:
        result = run_shell("ip route get 1.1.1.1 2>/dev/null | grep -oP 'src \\K\\S+' || ifconfig 2>/dev/null | grep -oP 'inet \\K\\d+\\.\\d+\\.\\d+\\.\\d+' || true", timeout=5)
        for token in result["stdout"].split():
            if token.count(".") == 3 and all(p.isdigit() and 0 <= int(p) <= 255 for p in token.split(".")):
                if token not in interfaces:
                    interfaces.append(token)
    except Exception:
        pass
    for port in known_ports:
        for iface in interfaces:
            try:
                import socket
                with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                    s.settimeout(0.5)
                    if s.connect_ex((iface, port)) == 0:
                        ports.add(port)
                        break
            except OSError:
                continue

    return sorted(ports)


def read_processes(limit=30):
    result = run_shell("ps -A -o pid=,comm=,etime=,pcpu=,pmem= 2>/dev/null | sort -k4 -nr | head -n 30", timeout=5)
    processes = []
    for line in result["stdout"].splitlines():
        parts = line.split()
        if len(parts) >= 5:
            processes.append({
                "pid": int(parts[0]) if parts[0].isdigit() else None,
                "name": parts[1],
                "elapsed": parts[2],
                "cpu": parts[3],
                "memory": parts[4],
            })
    return processes[:limit]


def read_tailscale_status():
    result = run_shell("tailscale status --json 2>/dev/null", timeout=5)
    if result["exitCode"] != 0:
        fallback_ip = os.environ.get("NUCLEO_TAILSCALE_IP")
        if not fallback_ip:
            return {"connected": False, "ip": None, "peers": 0, "raw": ""}
        try:
            peers = int(os.environ.get("NUCLEO_TAILSCALE_PEERS") or "0")
        except ValueError:
            peers = 0
        return {
            "connected": True,
            "ip": fallback_ip,
            "dnsName": os.environ.get("NUCLEO_TAILSCALE_DNS_NAME"),
            "peers": peers,
        }
    try:
        parsed = json.loads(result["stdout"])
        self_status = parsed.get("Self") or {}
        peers = parsed.get("Peer") or {}
        return {
            "connected": bool(self_status),
            "ip": self_status.get("TailscaleIPs", [None])[0],
            "dnsName": self_status.get("DNSName"),
            "peers": len(peers),
        }
    except json.JSONDecodeError:
        return {"connected": False, "ip": None, "peers": 0, "raw": result["stderr"]}


def server_status():
    return {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "hostname": os.uname().nodename,
        "uptimeSeconds": read_uptime_seconds(),
        "load": (os.getloadavg() if hasattr(os, "getloadavg") else None),
        "battery": read_battery_status(),
        "temperatures": read_temperatures(),
        "memory": read_memory(),
        "storage": read_storage(),
        "ports": read_listening_ports(),
        "tailscale": read_tailscale_status(),
        "processes": read_processes(),
    }


def registry_status():
    import urllib.request, urllib.error
    try:
        with urllib.request.urlopen("http://127.0.0.1:3100/healthz", timeout=3) as response:
            payload = json.loads(response.read().decode("utf-8"))
            return {"reachable": True, "status": payload, "error": None}
    except Exception as error:
        return {"reachable": False, "status": None, "error": str(error)}


def audit_server_action(action, command, result):
    audit_file = Path.home() / ".local" / "share" / "nukleo-server-actions.jsonl"
    audit_file.parent.mkdir(parents=True, exist_ok=True)
    record = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "action": action,
        "command": command,
        "exitCode": result.get("exitCode"),
    }
    try:
        with audit_file.open("a", encoding="utf-8") as output:
            output.write(json.dumps(record, ensure_ascii=False) + "\n")
        audit_file.chmod(0o600)
    except OSError:
        pass


def find_matching_pids(text_fragment):
    matches = []
    proc = Path("/proc")
    if not proc.exists():
        return matches
    current_pid = os.getpid()
    for process_dir in proc.iterdir():
        if not process_dir.name.isdigit():
            continue
        pid = int(process_dir.name)
        if pid == current_pid:
            continue
        try:
            cmdline = (process_dir / "cmdline").read_bytes().replace(b"\0", b" ").decode("utf-8", "replace")
        except OSError:
            continue
        if text_fragment in cmdline:
            matches.append(pid)
    return matches


def stop_matching_processes(text_fragment):
    stopped = []
    for pid in find_matching_pids(text_fragment):
        try:
            os.kill(pid, 15)
            stopped.append(pid)
        except (ProcessLookupError, PermissionError):
            continue
    time.sleep(0.8)
    return stopped


def execute_server_action(action):
    home = str(Path.home())
    nucleus = os.path.join(home, "server-projects", "Nukleo_360")
    staging = os.path.join(home, "server-projects", "servidor-gt-staging")
    production = os.path.join(home, "server-projects", "servidor-gt")
    control = os.path.join(home, "server-projects", "IPE3-Control_Optico")

    if action == "refresh":
        result = {"exitCode": 0, "stdout": "Estado actualizado.", "stderr": ""}
        audit_server_action(action, "refresh", result)
        return result
    if action == "restart_nukleo":
        stopped = stop_matching_processes("server-projects/Nukleo_360/server.py")
        if not stopped:
            stopped = stop_matching_processes("Nukleo_360/server.py")
        result = run_shell(
            f"cd {nucleus} && nohup python3 server.py >>{home}/nukleo360-local.log 2>&1 &",
            timeout=5,
        )
        audit_server_action(action, "python3 server.py", result)
        return result
    if action == "restart_ollama":
        stopped = stop_matching_processes("ollama serve")
        result = run_shell(
            f"nohup env OLLAMA_HOST=127.0.0.1:11434 ollama serve >>{home}/ollama.log 2>&1 &",
            timeout=5,
        )
        audit_server_action(action, "ollama serve", result)
        return result
    if action == "restart_staging":
        stopped = stop_matching_processes("uvicorn core_orquestador.main:app --port 8001")
        result = run_shell(
            f"cd {staging} && nohup python3 -m uvicorn core_orquestador.main:app --host 0.0.0.0 --port 8001 >>{home}/servidor-gt-staging-8001.log 2>&1 &",
            timeout=5,
        )
        audit_server_action(action, "uvicorn staging 8001", result)
        return result
    if action == "restart_production":
        stopped = stop_matching_processes("uvicorn core_orquestador.main:app --port 8000")
        result = run_shell(
            f"cd {production} && nohup python3 -m uvicorn core_orquestador.main:app --host 0.0.0.0 --port 8000 >>{home}/servidor8000.log 2>&1 &",
            timeout=5,
        )
        audit_server_action(action, "uvicorn production 8000", result)
        return result
    if action == "restart_control":
        stopped = stop_matching_processes("python3 -m http.server 8100")
        result = run_shell(
            f"nohup python3 -m http.server 8100 --bind 0.0.0.0 --directory {control} >>{home}/control_optico.log 2>&1 &",
            timeout=5,
        )
        audit_server_action(action, "http.server 8100", result)
        return result
    if action == "reboot_phone":
        result = run_shell("termux-reboot", timeout=10)
        audit_server_action(action, "termux-reboot", result)
        return result
    if action == "restart_android":
        result = run_shell("termux-restart", timeout=10)
        audit_server_action(action, "termux-restart", result)
        return result
    return {"exitCode": 400, "stdout": "", "stderr": "Acción no válida."}
EMAIL_PATTERN = re.compile(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", re.IGNORECASE)
PHONE_PATTERN = re.compile(
    r"(?<!\d)(?:\+?593[\s().-]*)?(?:0?9(?:[\s().-]*\d){8}|0?[2-7](?:[\s().-]*\d){7})(?!\d)"
)
CONTACT_LABEL_PATTERN = re.compile(
    r"(?:tel[eé]fono|telf\.?|celular|m[oó]vil|email|e-mail|correo)",
    re.IGNORECASE,
)
DATE_LABEL_PATTERN = re.compile(
    r"\bfecha\b(?!\s+(?:vencimiento|validez|caducidad|l[ií]mite|pago|entrega|expiraci[oó]n))"
    r"(?!\s+de\s+(?!emisi[oó]n|env[ií]o|proforma|cotizaci[oó]n))"
    r"(?:\s+de\s+(?:emisi[oó]n|env[ií]o|proforma|cotizaci[oó]n))?"
    r"|\b(?:emisi[oó]n|env[ií]o)\b",
    re.IGNORECASE,
)
DATE_VALUE_PATTERN = re.compile(
    r"(?<!\d)(?P<year_first>\d{4})[./-](?P<month_first>\d{1,2})[./-](?P<day_first>\d{1,2})(?!\d)"
    r"|(?<!\d)(?P<day>\d{1,2})[./-](?P<month>\d{1,2})[./-](?P<year>\d{2,4})(?!\d)"
    r"|(?<!\d)(?P<text_day>\d{1,2})\s+de\s+(?P<text_month>enero|febrero|marzo|abril|mayo|junio|"
    r"julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\s+de\s+(?P<text_year>\d{4})(?!\d)",
    re.IGNORECASE,
)
SPANISH_MONTHS = {
    "enero": 1,
    "febrero": 2,
    "marzo": 3,
    "abril": 4,
    "mayo": 5,
    "junio": 6,
    "julio": 7,
    "agosto": 8,
    "septiembre": 9,
    "setiembre": 9,
    "octubre": 10,
    "noviembre": 11,
    "diciembre": 12,
}
SENSITIVE_NAME_PATTERNS = (
    re.compile(r"\bcredential", re.IGNORECASE),
    re.compile(r"\bpassword\b", re.IGNORECASE),
    re.compile(r"\bcontrasen", re.IGNORECASE),
    re.compile(r"\bclaves?\b", re.IGNORECASE),
    re.compile(r"\bpin\b", re.IGNORECASE),
    re.compile(r"\bcodigo.{0,30}tarjetas?.{0,15}acceso", re.IGNORECASE),
    re.compile(r"\btarjetas?.{0,15}acceso", re.IGNORECASE),
)


def normalized(value):
    decomposed = unicodedata.normalize("NFKD", value.casefold())
    return "".join(character for character in decomposed if not unicodedata.combining(character))


def is_excluded_path(relative_path):
    if any(part.casefold() == "credenciales" for part in relative_path.parts):
        return True
    filename = relative_path.name
    if filename.startswith("~$") or filename.startswith(".") or filename.casefold() == "desktop.ini":
        return True
    comparable_name = normalized(filename)
    return any(pattern.search(comparable_name) for pattern in SENSITIVE_NAME_PATTERNS)


def is_within_company_root(path):
    if COMPANY_ROOT is None:
        return False
    try:
        path.resolve().relative_to(COMPANY_ROOT.resolve())
        return True
    except (OSError, ValueError):
        return False


def is_within_distributor_price_root(path):
    try:
        path.resolve().relative_to(DISTRIBUTOR_PRICE_ROOT.resolve())
        return True
    except (OSError, ValueError):
        return False


def list_directories(relative_path):
    if COMPANY_ROOT is None:
        return []
    parent = COMPANY_ROOT / relative_path
    if not parent.is_dir():
        return []
    return sorted(
        entry.name
        for entry in parent.iterdir()
        if entry.is_dir() and not entry.is_symlink() and entry.name.casefold() != "credenciales"
    )


def build_catalog():
    if COMPANY_ROOT is None:
        raise FileNotFoundError("Configura ALMA_COMPANY_ROOT con la ruta local de IPE3.")
    if not COMPANY_ROOT.is_dir():
        raise FileNotFoundError("No se encuentra la carpeta local configurada en ALMA_COMPANY_ROOT.")

    documents = []
    section_counts = {}
    for current, directory_names, file_names in os.walk(COMPANY_ROOT, followlinks=False):
        current_path = Path(current)
        current_relative = current_path.relative_to(COMPANY_ROOT)
        directory_names[:] = [
            name for name in directory_names
            if name.casefold() != "credenciales"
            and not name.startswith(".")
            and not (current_path / name).is_symlink()
        ]
        for filename in file_names:
            path = current_path / filename
            relative = path.relative_to(COMPANY_ROOT)
            extension = path.suffix.casefold()
            if extension not in ALLOWED_EXTENSIONS or is_excluded_path(relative) or path.is_symlink():
                continue
            if not is_within_company_root(path):
                continue
            try:
                details = path.stat(follow_symlinks=False)
            except OSError:
                continue
            section = relative.parts[0] if len(relative.parts) > 1 else "Archivos principales"
            section_counts[section] = section_counts.get(section, 0) + 1
            documents.append({
                "path": relative.as_posix(),
                "name": filename,
                "folder": current_relative.as_posix() if current_relative.parts else "Archivos principales",
                "section": section,
                "extension": extension.lstrip(".").upper(),
                "size": details.st_size,
                "modified": int(details.st_mtime),
            })

    documents.sort(key=lambda item: (item["section"].casefold(), item["path"].casefold()))
    return {
        "documentCount": len(documents),
        "sections": [
            {"name": name, "count": count}
            for name, count in sorted(section_counts.items(), key=lambda item: item[0].casefold())
        ],
        "documents": documents,
        "clients": list_directories(Path("ADMINISTRATIVO") / "CLIENTES"),
        "projects": list_directories(Path("PROYECTOS")),
    }


def normalize_phone(value):
    digits = re.sub(r"\D", "", value)
    if digits.startswith("593") and len(digits) in {11, 12}:
        return "+" + digits
    if len(digits) == 9 and digits.startswith("9"):
        digits = "0" + digits
    if len(digits) not in {9, 10}:
        return ""
    return digits


def extract_emails(value):
    return {match.lower() for match in EMAIL_PATTERN.findall(value)}


def extract_phones(value):
    return {phone for match in PHONE_PATTERN.findall(value) if (phone := normalize_phone(match))}


def parse_proforma_date(value):
    match = DATE_VALUE_PATTERN.search(value)
    if not match:
        return ""
    if match.group("year_first"):
        year = int(match.group("year_first"))
        month = int(match.group("month_first"))
        day = int(match.group("day_first"))
    elif match.group("text_day"):
        year = int(match.group("text_year"))
        month = SPANISH_MONTHS[match.group("text_month").casefold()]
        day = int(match.group("text_day"))
    else:
        year = int(match.group("year"))
        if year < 100:
            year += 2000 if year < 70 else 1900
        month = int(match.group("month"))
        day = int(match.group("day"))
    try:
        parsed = date(year, month, day)
    except ValueError:
        return ""
    return parsed.isoformat() if 1900 <= year <= 2100 else ""


def extract_proforma_dates(text):
    lines = text.splitlines()
    dates = set()
    for index, line in enumerate(lines):
        for label in DATE_LABEL_PATTERN.finditer(line):
            context = "\n".join(lines[index:index + 2])[label.end():]
            parsed = parse_proforma_date(context[:160])
            if parsed:
                dates.add(parsed)
    return sorted(dates)


def extract_xlsx_proforma_dates(cells):
    dates = set(extract_proforma_dates(" ".join(cells.values())))
    for column, value in cells.items():
        if not DATE_LABEL_PATTERN.search(value):
            continue
        label_index = column_number(column)
        for target_index in range(label_index + 1, label_index + 4):
            candidate = cells.get(column_name(target_index), "").strip()
            if not candidate:
                continue
            parsed = parse_proforma_date(candidate)
            if not parsed and re.fullmatch(r"\d{1,5}(?:\.\d+)?", candidate):
                serial = int(float(candidate))
                if 1 <= serial <= 73050:
                    parsed = (date(1899, 12, 30) + timedelta(days=serial)).isoformat()
            if parsed:
                dates.add(parsed)
                break
    return dates


def parse_xlsx_client_contacts(path):
    namespace = {"main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    emails = set()
    phones = set()
    dates = set()
    with zipfile.ZipFile(path) as workbook:
        xml_files = [
            item for item in workbook.infolist()
            if item.filename == "xl/sharedStrings.xml"
            or re.fullmatch(r"xl/worksheets/sheet\d+\.xml", item.filename)
        ]
        if sum(item.file_size for item in xml_files) > 20 * 1024 * 1024:
            raise ValueError("El contenido de la hoja de cálculo excede el límite de lectura.")

        shared_strings = []
        if "xl/sharedStrings.xml" in workbook.namelist():
            shared_root = ET.fromstring(workbook.read("xl/sharedStrings.xml"))
            shared_strings = [
                "".join(node.text or "" for node in item.findall(".//main:t", namespace))
                for item in shared_root.findall("main:si", namespace)
            ]

        for item in xml_files:
            if not item.filename.startswith("xl/worksheets/"):
                continue
            sheet_root = ET.fromstring(workbook.read(item.filename))
            for row in sheet_root.findall(".//main:sheetData/main:row", namespace):
                cells = {}
                for cell in row.findall("main:c", namespace):
                    reference = cell.get("r", "")
                    column = "".join(character for character in reference if character.isalpha())
                    value_node = cell.find("main:v", namespace)
                    inline_node = cell.find("main:is", namespace)
                    if cell.get("t") == "s" and value_node is not None:
                        value = shared_strings[int(value_node.text)]
                    elif inline_node is not None:
                        value = "".join(node.text or "" for node in inline_node.findall(".//main:t", namespace))
                    elif value_node is not None:
                        value = value_node.text or ""
                    else:
                        continue
                    cells[column] = value

                dates.update(extract_xlsx_proforma_dates(cells))
                labels = []
                for column, value in cells.items():
                    normalized_value = normalized(value)
                    if CONTACT_LABEL_PATTERN.search(value):
                        field = "email" if "email" in normalized_value or "correo" in normalized_value else "phone"
                        labels.append((column, field))
                labels.sort(key=lambda item: column_number(item[0]))
                if not labels:
                    continue

                first_label_by_field = {}
                for column, field in labels:
                    column_index = column_number(column)
                    if field in first_label_by_field or column_index > 7:
                        continue
                    first_label_by_field[field] = column_index

                    for target_index in range(column_index + 1, column_index + 4):
                        if any(column_number(label_column) == target_index for label_column, _ in labels):
                            break
                        target = column_name(target_index)
                        value = cells.get(target, "").strip()
                        if not value:
                            continue
                        if field == "email":
                            emails.update(extract_emails(value))
                        else:
                            phones.update(extract_phones(value))
                        break

    return emails, phones, dates


def column_number(column):
    result = 0
    for character in column:
        result = result * 26 + ord(character.upper()) - ord("A") + 1
    return result


def column_name(number):
    result = ""
    while number:
        number, remainder = divmod(number - 1, 26)
        result = chr(ord("A") + remainder) + result
    return result


def parse_pdf_client_contacts(path):
    executable = shutil.which("pdftotext")
    if not executable:
        raise RuntimeError("Hace falta pdftotext para leer los datos de las proformas PDF.")
    result = subprocess.run(
        [executable, "-layout", str(path), "-"],
        capture_output=True,
        text=True,
        errors="replace",
        timeout=20,
        check=False,
    )
    if result.returncode:
        raise RuntimeError("No se pudo leer el texto de una proforma PDF.")

    emails = set()
    phones = set()
    dates = set(extract_proforma_dates(result.stdout))
    for line in result.stdout.splitlines():
        labels = list(CONTACT_LABEL_PATTERN.finditer(line))
        for index, label in enumerate(labels):
            if label.start() > 45:
                continue
            normalized_label = normalized(label.group())
            field = "email" if "email" in normalized_label or "correo" in normalized_label else "phone"
            end = labels[index + 1].start() if index + 1 < len(labels) else len(line)
            value = line[label.end():end]
            if field == "email":
                emails.update(extract_emails(value))
            else:
                phones.update(extract_phones(value))
            break
    return emails, phones, dates


def build_proforma_contact_suggestions():
    catalog = build_catalog()
    suggestions = {}
    warnings = []
    scanned = 0
    for document in catalog["documents"]:
        relative = PurePosixPath(document["path"])
        if (
            len(relative.parts) < 4
            or relative.parts[:2] != ("ADMINISTRATIVO", "CLIENTES")
            or relative.suffix.casefold() not in {".pdf", ".xlsx", ".xlsm"}
            or not any(term in normalized("/".join(relative.parts[3:])) for term in PROFORMA_TERMS)
        ):
            continue

        source_path = PurePosixPath(*relative.parts[:3]).as_posix()
        entry = suggestions.setdefault(source_path, {
            "sourcePath": source_path,
            "folder": relative.parts[2],
            "phones": set(),
            "emails": set(),
            "dates": set(),
            "sources": [],
        })
        file_path = COMPANY_ROOT.joinpath(*relative.parts)
        try:
            emails, phones, dates = (
                parse_pdf_client_contacts(file_path)
                if relative.suffix.casefold() == ".pdf"
                else parse_xlsx_client_contacts(file_path)
            )
            entry["emails"].update(emails)
            entry["phones"].update(phones)
            entry["dates"].update(dates)
            entry["sources"].append(relative.name)
            scanned += 1
        except (OSError, ValueError, zipfile.BadZipFile, ET.ParseError, subprocess.TimeoutExpired, RuntimeError) as error:
            warnings.append({"file": relative.name, "message": str(error)})

    contacts = []
    for entry in suggestions.values():
        if not entry["emails"] and not entry["phones"] and not entry["dates"]:
            continue
        contacts.append({
            "sourcePath": entry["sourcePath"],
            "folder": entry["folder"],
            "emails": sorted(entry["emails"]),
            "phones": sorted(entry["phones"]),
            "dates": sorted(entry["dates"]),
            "sources": sorted(set(entry["sources"])),
        })
    return {"scanned": scanned, "contacts": contacts, "warnings": warnings}


class AlmaHandler(SimpleHTTPRequestHandler):
    server_version = "NUKLEO360/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_ROOT), **kwargs)

    def is_superadmin_network_request(self):
        peer = self.client_address[0]
        try:
            address = ipaddress.ip_address(peer)
        except ValueError:
            return False
        if address.is_loopback:
            return True
        tailscale_networks = (
            ipaddress.ip_network("100.64.0.0/10"),
            ipaddress.ip_network("fd7a:115c:a1e0::/48"),
        )
        return any(address in network for network in tailscale_networks)

    def do_OPTIONS(self):
        if not self.is_superadmin_network_request():
            self.send_json(403, {"error": "Acceso permitido solo desde Tailscale o el servidor local."})
            return
        self.send_response(204)
        origin = self.headers.get("Origin") or ""
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Max-Age", "600")
        self.end_headers()

    def do_POST(self):
        request = urlsplit(self.path)
        clientes_path = request.path == "/api/server/clientes"
        if not clientes_path and not self.is_superadmin_network_request():
            self.send_json(403, {"error": "Acceso permitido solo desde Tailscale o el servidor local."})
            return
        try:
            length = int(self.headers.get("Content-Length") or "0")
            payload = json.loads(self.rfile.read(length).decode("utf-8")) if length else {}
        except (ValueError, json.JSONDecodeError):
            self.send_json(400, {"error": "El cuerpo debe ser JSON válido."})
            return

        if request.path == "/api/server/action":
            action = str(payload.get("action") or "").strip()
            allowed = {
                "refresh", "restart_nukleo", "restart_ollama", "restart_staging",
                "restart_production", "restart_control", "reboot_phone",
                "restart_android",
            }
            if action not in allowed:
                self.send_json(400, {"error": "Acción no permitida."})
                return
            if action in {"reboot_phone", "restart_android"} and payload.get("confirm") != "CONFIRMAR":
                self.send_json(409, {"error": "Esta acción requiere confirmación explícita."})
                return
            result = execute_server_action(action)
            self.send_json(200 if result["exitCode"] in {0, 124} else 500, {
                "action": action,
                "result": result,
            })
            return
        if request.path == "/api/server/import-csv":
            filename = str(payload.get("filename") or "import.csv").strip()
            data_b64 = str(payload.get("data") or "").strip()
            if not data_b64:
                self.send_json(400, {"error": "No se recibió ningún archivo."})
                return
            try:
                raw = base64.b64decode(data_b64, validate=True)
            except Exception:
                self.send_json(400, {"error": "El archivo no es base64 válido."})
                return
            if len(raw) > 200 * 1024 * 1024:
                self.send_json(413, {"error": "El archivo supera 200 MB."})
                return
            target_dir = Path.home() / "sri_csv"
            target_dir.mkdir(parents=True, exist_ok=True)
            safe_name = "".join(c for c in filename if c.isalnum() or c in "._-").strip() or "import.csv"
            if not safe_name.lower().endswith(".csv"):
                safe_name += ".csv"
            target_file = target_dir / safe_name
            target_file.write_bytes(raw)
            mode_arg = " --replace" if str(payload.get("mode") or "").strip() == "replace" else ""
            result = run_shell(
                f"cd ~/repos/Control_Optico/registry-api && set -a && . ./.env && set +a && npm run import -- {target_file}{mode_arg}",
                timeout=590,
            )
            self.send_json(200 if result.get("exitCode") == 0 else 500, {
                "file": str(target_file),
                "result": result,
            })
            return
        if request.path == "/api/server/registry-count":
            try:
                count_result = run_shell(
                    "PGPASSWORD=$(grep -o 'registry_api:[^@]*' ~/repos/Control_Optico/registry-api/.env | cut -d: -f2) psql -h 127.0.0.1 -p 5432 -U registry_api -d sri_registry -tAc \"SELECT count(*) FROM public.sri_registry_pichincha;\"",
                    timeout=30,
                )
                count_text = (count_result.get("stdout") or "0").strip()
                count = int(count_text) if count_text.isdigit() else 0
                self.send_json(200, {"count": count})
            except Exception as error:
                self.send_json(500, {"error": str(error)})
            return
        if request.path == "/api/server/lookup":
            identification = str(payload.get("identification") or "").strip()
            if not identification:
                self.send_json(400, {"error": "Escribe una cédula o RUC."})
                return
            search_ruc = identification
            if re.fullmatch(r"\d{10}", identification):
                search_ruc = identification + "001"
            elif not re.fullmatch(r"\d{13}", identification):
                self.send_json(400, {"error": "La cédula debe tener 10 dígitos o el RUC 13 dígitos."})
                return
            like_pattern = search_ruc + "%"
            try:
                result = run_shell(
                    "PGPASSWORD=$(grep -o 'registry_api:[^@]*' ~/repos/Control_Optico/registry-api/.env | cut -d: -f2) "
                    "psql -h 127.0.0.1 -p 5432 -U registry_api -d sri_registry -tAc "
                    f"\"SELECT ruc, legal_name, province, canton, parish FROM public.sri_registry_pichincha "
                    f"WHERE ruc LIKE '{like_pattern}' LIMIT 10;\"",
                    timeout=30,
                )
                output = (result.get("stdout") or "").strip()
                rows = []
                if output:
                    for line in output.split("\n"):
                        line = line.strip()
                        if not line:
                            continue
                        parts = line.split("|")
                        if len(parts) >= 5:
                            rows.append({
                                "ruc": parts[0].strip(),
                                "legal_name": parts[1].strip(),
                                "province": parts[2].strip(),
                                "canton": parts[3].strip(),
                                "parish": parts[4].strip(),
                            })
                self.send_json(200, {"rows": rows, "count": len(rows)})
            except Exception as error:
                self.send_json(500, {"error": str(error)})
            return
        if request.path == "/api/server/command":
            command = str(payload.get("command") or "").strip()
            if not command:
                self.send_json(400, {"error": "Escribe un comando."})
                return
            if payload.get("confirm") != "EJECUTAR":
                self.send_json(409, {"error": "El comando requiere confirmación explícita."})
                return
            result = run_shell(command, timeout=60)
            audit_server_action("terminal", command, result)
            self.send_json(200, {"command": command, "result": result})
            return
        if request.path == "/api/server/clientes":
            nombre = str(payload.get("nombre") or "").strip()
            telefono = str(payload.get("telefono") or "").strip()
            email = str(payload.get("email") or "").strip()
            direccion = str(payload.get("direccion") or "").strip()
            ciudad = str(payload.get("ciudad") or "").strip()
            estado = str(payload.get("estado") or "Por revisar").strip()
            notas = str(payload.get("notas") or "").strip()
            fuente_pdf = payload.get("fuente_pdf") or []
            if not isinstance(fuente_pdf, list):
                fuente_pdf = [fuente_pdf]
            trabajos = payload.get("trabajos") or []
            if not nombre:
                self.send_json(400, {"error": "El nombre es obligatorio."})
                return
            try:
                if fuente_pdf:
                    fuente_sql = "ARRAY[" + ",".join("'" + str(f).replace("'", "''") + "'" for f in fuente_pdf) + "]::text[]"
                else:
                    fuente_sql = "ARRAY[]::text[]"
                trabajos_sql = json.dumps(trabajos, ensure_ascii=False).replace("'", "''")
                result = pg_clientes_exec(
                    f"INSERT INTO clientes (nombre, telefono, email, direccion, ciudad, estado, notas, fuente_pdf, trabajos, created_at, updated_at) "
                    f"VALUES ('{nombre.replace(chr(39), chr(39)+chr(39))}', '{telefono.replace(chr(39), chr(39)+chr(39))}', "
                    f"'{email.replace(chr(39), chr(39)+chr(39))}', '{direccion.replace(chr(39), chr(39)+chr(39))}', "
                    f"'{ciudad.replace(chr(39), chr(39)+chr(39))}', '{estado.replace(chr(39), chr(39)+chr(39))}', "
                    f"'{notas.replace(chr(39), chr(39)+chr(39))}', {fuente_sql}, '{trabajos_sql}'::jsonb, NOW(), NOW())"
                )
                if result.get("exitCode", 0) != 0:
                    self.send_json(500, {"error": result.get("stderr", "Error al insertar cliente")})
                    return
                self.send_json(201, {"success": True, "message": "Cliente creado."})
            except Exception as error:
                self.send_json(500, {"error": str(error)})
            return
        self.send_json(404, {"error": "Ruta no encontrada."})

    def do_PUT(self):
        request = urlsplit(self.path)
        clientes_path = request.path.startswith("/api/server/clientes/")
        if not clientes_path and not self.is_superadmin_network_request():
            self.send_json(403, {"error": "Acceso permitido solo desde Tailscale o el servidor local."})
            return
        match = re.match(r"^/api/server/clientes/(\d+)$", request.path)
        if not match:
            self.send_json(404, {"error": "Ruta no encontrada."})
            return
        cliente_id = match.group(1)
        try:
            length = int(self.headers.get("Content-Length") or "0")
            payload = json.loads(self.rfile.read(length).decode("utf-8")) if length else {}
        except (ValueError, json.JSONDecodeError):
            self.send_json(400, {"error": "El cuerpo debe ser JSON válido."})
            return
        nombre = str(payload.get("nombre") or "").strip()
        telefono = str(payload.get("telefono") or "").strip()
        email = str(payload.get("email") or "").strip()
        direccion = str(payload.get("direccion") or "").strip()
        ciudad = str(payload.get("ciudad") or "").strip()
        estado = str(payload.get("estado") or "Por revisar").strip()
        notas = str(payload.get("notas") or "").strip()
        if not nombre:
            self.send_json(400, {"error": "El nombre es obligatorio."})
            return
        try:
            result = pg_clientes_exec(
                f"UPDATE clientes SET nombre='{nombre.replace(chr(39), chr(39)+chr(39))}', "
                f"telefono='{telefono.replace(chr(39), chr(39)+chr(39))}', "
                f"email='{email.replace(chr(39), chr(39)+chr(39))}', "
                f"direccion='{direccion.replace(chr(39), chr(39)+chr(39))}', "
                f"ciudad='{ciudad.replace(chr(39), chr(39)+chr(39))}', "
                f"estado='{estado.replace(chr(39), chr(39)+chr(39))}', "
                f"notas='{notas.replace(chr(39), chr(39)+chr(39))}', updated_at=NOW() "
                f"WHERE id={cliente_id}"
            )
            if result.get("exitCode", 0) != 0:
                self.send_json(500, {"error": result.get("stderr", "Error al actualizar cliente")})
                return
            self.send_json(200, {"success": True, "message": "Cliente actualizado."})
        except Exception as error:
            self.send_json(500, {"error": str(error)})

    def do_DELETE(self):
        request = urlsplit(self.path)
        clientes_path = request.path.startswith("/api/server/clientes/")
        if not clientes_path and not self.is_superadmin_network_request():
            self.send_json(403, {"error": "Acceso permitido solo desde Tailscale o el servidor local."})
            return
        match = re.match(r"^/api/server/clientes/(\d+)$", request.path)
        if not match:
            self.send_json(404, {"error": "Ruta no encontrada."})
            return
        cliente_id = match.group(1)
        try:
            result = pg_clientes_exec(f"DELETE FROM clientes WHERE id={cliente_id}")
            if result.get("exitCode", 0) != 0:
                self.send_json(500, {"error": result.get("stderr", "Error al eliminar cliente")})
                return
            self.send_json(200, {"success": True, "message": "Cliente eliminado."})
        except Exception as error:
            self.send_json(500, {"error": str(error)})

    def do_GET(self):
        request = urlsplit(self.path)
        # El endpoint de clientes es accesible desde cualquier origen (no requiere IP de Tailscale)
        clientes_path = (
            request.path == "/api/server/clientes"
            or request.path.startswith("/api/server/clientes/")
            or request.path == "/api/server/clientes-file"
        )
        if not clientes_path and not self.is_superadmin_network_request():
            self.send_json(403, {"error": "Acceso permitido solo desde Tailscale o el servidor local."})
            return
        if request.path == "/api/server/status":
            self.send_json(200, server_status())
            return
        if request.path == "/api/server/registry":
            self.send_json(200, registry_status())
            return
        if request.path == "/api/server/registry-count":
            try:
                count_result = run_shell(
                    "PGPASSWORD=$(grep -o 'registry_api:[^@]*' ~/repos/Control_Optico/registry-api/.env | cut -d: -f2) psql -h 127.0.0.1 -p 5432 -U registry_api -d sri_registry -tAc \"SELECT count(*) FROM public.sri_registry_pichincha;\"",
                    timeout=30,
                )
                count_text = (count_result.get("stdout") or "0").strip()
                count = int(count_text) if count_text.isdigit() else 0
                self.send_json(200, {"count": count})
            except Exception as error:
                self.send_json(500, {"error": str(error)})
            return
        if request.path == "/api/server/clientes" or request.path.startswith("/api/server/clientes/"):
            match = re.match(r"^/api/server/clientes(?:/(\d+))?$", request.path)
            if match and match.group(1):
                cliente_id = match.group(1)
                rows = pg_clientes_query(f"SELECT id, nombre, telefono, email, direccion, ciudad, estado, notas, fuente_pdf, trabajos, created_at, updated_at FROM clientes WHERE id={cliente_id}")
                if isinstance(rows, dict) and "error" in rows:
                    self.send_json(500, {"error": rows["error"]})
                    return
                if not rows:
                    self.send_json(404, {"error": "Cliente no encontrado."})
                    return
                self.send_json(200, rows[0])
                return
            search = parse_qs(request.query).get("search", [""])[0].strip()
            sql = "SELECT id, nombre, telefono, email, direccion, ciudad, estado, notas, fuente_pdf, trabajos, created_at, updated_at FROM clientes"
            if search:
                safe = search.replace("'", "''")
                sql += f" WHERE nombre ILIKE '%{safe}%' OR telefono ILIKE '%{safe}%' OR email ILIKE '%{safe}%' OR ciudad ILIKE '%{safe}%'"
            sql += " ORDER BY id"
            rows = pg_clientes_query(sql)
            if isinstance(rows, dict) and "error" in rows:
                self.send_json(500, {"error": rows["error"]})
                return
            self.send_json(200, {"clientes": rows, "count": len(rows)})
            return
        if request.path == "/api/product-catalog":
            try:
                catalog = json.loads(PRODUCT_CATALOG_FILE.read_text(encoding="utf-8"))
                if not isinstance(catalog, dict) or not isinstance(catalog.get("products"), list):
                    raise ValueError("El catálogo local de productos tiene un formato no válido.")
                self.send_json(200, catalog)
            except (OSError, ValueError) as error:
                self.send_json(503, {"error": str(error)})
            return
        if request.path == "/api/product-source":
            self.serve_product_source(parse_qs(request.query).get("path", [""])[0])
            return
        if request.path == "/api/catalog":
            try:
                self.send_json(200, build_catalog())
            except (FileNotFoundError, OSError) as error:
                self.send_json(503, {"error": str(error)})
            return
        if request.path == "/api/proforma-contacts":
            try:
                self.send_json(200, build_proforma_contact_suggestions())
            except (FileNotFoundError, OSError, RuntimeError) as error:
                self.send_json(503, {"error": str(error)})
            return
        if request.path == "/api/file":
            self.serve_company_file(parse_qs(request.query).get("path", [""])[0])
            return
        if request.path == "/api/server/clientes-file":
            self.serve_clientes_file(parse_qs(request.query).get("path", [""])[0])
            return
        super().do_GET()

    def serve_company_file(self, raw_path):
        if COMPANY_ROOT is None:
            self.send_error(404)
            return
        relative = PurePosixPath(raw_path)
        if not raw_path or relative.is_absolute() or any(part in {"", ".", ".."} for part in relative.parts):
            self.send_error(404)
            return
        if is_excluded_path(relative) or relative.suffix.casefold() not in ALLOWED_EXTENSIONS:
            self.send_error(404)
            return

        target = COMPANY_ROOT.joinpath(*relative.parts)
        if target.is_symlink() or not target.is_file() or not is_within_company_root(target):
            self.send_error(404)
            return

        try:
            content_length = target.stat(follow_symlinks=False).st_size
            with target.open("rb") as source:
                self.send_response(200)
                self.send_header("Content-Type", mimetypes.guess_type(target.name)[0] or "application/octet-stream")
                self.send_header("Content-Length", str(content_length))
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Cache-Control", "no-store")
                disposition = "inline" if target.suffix.casefold() in INLINE_EXTENSIONS else "attachment"
                self.send_header(
                    "Content-Disposition",
                    f"{disposition}; filename*=UTF-8''{quote(target.name)}",
                )
                self.end_headers()
                while chunk := source.read(64 * 1024):
                    self.wfile.write(chunk)
        except OSError:
            self.send_error(404)

    def serve_clientes_file(self, raw_path):
        if CLIENTES_PDFS_ROOT is None or not CLIENTES_PDFS_ROOT.exists():
            self.send_error(404)
            return
        relative = PurePosixPath(raw_path)
        if not raw_path or relative.is_absolute() or any(part in {"", ".", ".."} for part in relative.parts):
            self.send_error(404)
            return
        target = CLIENTES_PDFS_ROOT.joinpath(*relative.parts)
        if target.is_symlink() or not target.is_file() or not target.suffix.casefold() == ".pdf":
            self.send_error(404)
            return
        try:
            content_length = target.stat(follow_symlinks=False).st_size
            with target.open("rb") as source:
                self.send_response(200)
                self.send_header("Content-Type", "application/pdf")
                self.send_header("Content-Length", str(content_length))
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Cache-Control", "no-store")
                self.send_header(
                    "Content-Disposition",
                    f"inline; filename*=UTF-8''{quote(target.name)}",
                )
                self.end_headers()
                while chunk := source.read(64 * 1024):
                    self.wfile.write(chunk)
        except OSError:
            self.send_error(404)

    def serve_product_source(self, raw_path):
        if DISTRIBUTOR_PRICE_ROOT is None:
            self.send_error(404)
            return
        relative = PurePosixPath(raw_path)
        if (
            len(relative.parts) < 2
            or relative.parts[0] != "PRECIOS DISTRIBUIDORES"
            or any(part in {"", ".", ".."} for part in relative.parts)
            or is_excluded_path(relative)
        ):
            self.send_error(404)
            return

        target = DISTRIBUTOR_PRICE_ROOT
        has_symlink = target.is_symlink()
        for part in relative.parts[1:]:
            target = target / part
            has_symlink = has_symlink or target.is_symlink()
        if (
            has_symlink
            or not target.is_file()
            or target.suffix.casefold() not in {".pdf", ".jpeg", ".jpg", ".png"}
            or not is_within_distributor_price_root(target)
        ):
            self.send_error(404)
            return

        try:
            content_length = target.stat(follow_symlinks=False).st_size
            with target.open("rb") as source:
                self.send_response(200)
                self.send_header("Content-Type", mimetypes.guess_type(target.name)[0] or "application/octet-stream")
                self.send_header("Content-Length", str(content_length))
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Disposition", f"inline; filename*=UTF-8''{quote(target.name)}")
                self.end_headers()
                while chunk := source.read(64 * 1024):
                    self.wfile.write(chunk)
        except BrokenPipeError:
            return
        except OSError:
            self.send_error(404)

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        origin = self.headers.get("Origin") or ""
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format_string, *args):
        return


if __name__ == "__main__":
    address = ("0.0.0.0", 8765)
    print(f"NUKLEO360 disponible en http://{address[0]}:{address[1]}")
    ThreadingHTTPServer(address, AlmaHandler).serve_forever()
