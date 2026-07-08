# Cloudflare Tunnel Notes

## Current Setup

The project can be exposed temporarily with a Cloudflare quick tunnel:

```powershell
.\tools\cloudflared.exe tunnel --url http://localhost:3000 --no-autoupdate
```

Quick tunnels are free and useful for verification/testing, but they have no uptime guarantee and the URL can disappear when the process stops.

## Stable Setup

For a stable website URL, use a named Cloudflare Tunnel connected to a domain you control, such as `savekr.store`.

High-level flow:

1. Add the domain to Cloudflare.
2. Create a named tunnel in the Cloudflare dashboard or with `cloudflared`.
3. Publish an application route, for example `app.savekr.store`, pointing to `http://localhost:3000`.
4. Cloudflare creates or expects a DNS record that routes the hostname to the tunnel.
5. Run `cloudflared` as a long-running service on the machine/server hosting the app.

## Load Balancers

Cloudflare public load balancers are only needed later if we run multiple tunnel origins and want failover or traffic steering. For one app on one machine, a named tunnel and DNS route is enough.
