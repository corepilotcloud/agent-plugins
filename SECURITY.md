# Security

## Reporting a vulnerability

Report it privately through GitHub: **Security → Report a vulnerability** on
this repository. Please don't open a public issue.

That covers this repository (the plugin manifests, the skills and the
workflows that publish them) and the CorePilot MCP server the plugins connect
to, `https://terminal.corepilot.ai/mcp`. If GitHub isn't an option, email
support@corepilotcloud.com.

We'll reply in the report and tell you when it's fixed.

## What the plugins do

The plugins hold no credentials. They point your agent at CorePilot's MCP
server, which signs you in with OAuth in your browser; your agent acts with
your own CorePilot permissions and nothing more.
