# GIIT Portal AI — deployment and operating notes

## Service design

GIIT uses one FreeLLMAPI-compatible model endpoint behind separate portal assistants. The backend selects the assistant policy from the requested portal and checks the authenticated user's assigned role before calling the model. The model receives no database connection, SQL tools, application secrets or privileged actions. Prompts and responses are not written to the audit log; successful assistant use is logged with the user and portal identifier only.

## Portal access map

| Assistant | Required GIIT role |
|---|---|
| Student | `student` |
| Admissions | `admissions` |
| Lecturer | `lecturer` |
| Academic Affairs | `academic_officer` |
| Finance | `finance` |
| HR | `hr` |
| Library | `librarian` |
| Newsroom | `news_administrator`, `news_editor` or `news_author` |
| Alumni | `alumni` |
| Super Administrator | `super_administrator`, `system_administrator` or `administrator` |

## Render environment

Set these variables on the GIIT backend service. Never commit the API key to Git or place it in frontend environment variables.

- `FREELLMAPI_BASE_URL`: HTTPS tunnel origin ending in `/v1`.
- `FREELLMAPI_API_KEY`: the same bearer API key configured in FreeLLMAPI.
- `FREELLMAPI_MODEL`: `auto` for the current pilot.

The backend refuses production model URLs that do not use HTTPS. The assistant service is disabled by default in `giit_ai_assistant_settings`; a Super Administrator must enable it in System Configuration after the backend environment is ready.

## Local pilot tunnel

FreeLLMAPI must be running on the GIIT operator's Windows machine and listening on `127.0.0.1:31415`. Cloudflared provides an outbound HTTPS tunnel to that local port. The currently created quick tunnel is temporary and has no uptime guarantee. Its URL may change when the tunnel process stops. Use a named Cloudflare Tunnel and a controlled GIIT hostname before production use. Do not expose port 31415 directly to the internet.

## Current pilot limitations

The first release provides role-isolated conversational assistants with separate system instructions. It does not yet retrieve private student, staff, finance, admissions, library or newsroom records, and it cannot perform portal actions. Connect approved GIIT knowledge sources later through server-side, per-portal retrieval with explicit document permissions and citations. Keep high-impact decisions behind the existing human approval workflows.

## Validation checklist

1. Confirm FreeLLMAPI `/v1/models` responds with the bearer key.
2. Confirm the HTTPS tunnel forwards to the local service.
3. Set the Render environment variables above and wait for backend deployment.
4. Confirm migration `050_giit_ai_assistant_settings.sql` has run on startup.
5. Sign in as a Super Administrator and confirm the central AI switch is OFF by default.
6. Enable the switch and test each assistant with an account holding its matching role.
7. Confirm another portal role receives HTTP 403 when requesting an assistant it is not assigned.
8. Switch AI OFF and confirm requests return HTTP 503 while ordinary portal functions continue working.
9. Before production, replace the quick tunnel with a named tunnel and complete security, availability and prompt-injection testing.
