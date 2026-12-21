import unittest
from types import SimpleNamespace
from unittest.mock import patch

from server import AlmaHandler, read_battery_status, read_listening_ports, read_tailscale_status


class ServerAccessTests(unittest.TestCase):
    def is_allowed(self, peer):
        handler = SimpleNamespace(client_address=(peer, 12345))
        return AlmaHandler.is_superadmin_network_request(handler)

    def test_allows_loopback_and_tailscale_addresses(self):
        for address in ("127.0.0.1", "::1", "100.95.106.61", "fd7a:115c:a1e0::1234"):
            with self.subTest(address=address):
                self.assertTrue(self.is_allowed(address))

    def test_rejects_private_lan_and_public_addresses(self):
        for address in ("192.168.1.20", "10.0.0.5", "172.20.0.1", "8.8.8.8"):
            with self.subTest(address=address):
                self.assertFalse(self.is_allowed(address))

    def test_battery_status_remains_available_when_android_blocks_sysfs(self):
        inaccessible_power_supply = SimpleNamespace(
            exists=lambda: True,
            iterdir=lambda: (_ for _ in ()).throw(PermissionError("permission denied")),
        )
        with patch("server.run_shell", return_value={"exitCode": 1}), patch(
            "server.Path", return_value=inaccessible_power_supply
        ):
            battery = read_battery_status()

        self.assertEqual(battery["status"], "no disponible")

    def test_listening_ports_fallback_reads_proc_net_tcp(self):
        proc_tcp = SimpleNamespace(
            read_text=lambda: "header\n  0: 0100007F:1234 00000000:0000 0A\n"
        )
        proc_tcp6 = SimpleNamespace(read_text=lambda: "header\n")
        with patch("server.run_shell", return_value={"exitCode": 1, "stdout": ""}), patch(
            "server.Path", side_effect=[proc_tcp, proc_tcp6]
        ), patch.dict(
            "server.os.environ", {"NUCLEO_LISTENING_PORTS": "8765,11434"}, clear=True
        ):
            ports = read_listening_ports()

        self.assertEqual(ports, [4660, 8765, 11434])

    def test_tailscale_status_uses_configured_fallback(self):
        with patch("server.run_shell", return_value={"exitCode": 127, "stdout": ""}), patch.dict(
            "server.os.environ",
            {
                "NUCLEO_TAILSCALE_IP": "100.95.106.61",
                "NUCLEO_TAILSCALE_DNS_NAME": "realme-gt-master-edition",
                "NUCLEO_TAILSCALE_PEERS": "2",
            },
            clear=True,
        ):
            status = read_tailscale_status()

        self.assertEqual(status["ip"], "100.95.106.61")
        self.assertEqual(status["dnsName"], "realme-gt-master-edition")
        self.assertEqual(status["peers"], 2)


if __name__ == "__main__":
    unittest.main()
