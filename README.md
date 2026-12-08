# EconLab

Experimental economics teaching platform with 50 labs, scenario comparison, classroom simulations, AI backgrounder support, and a System Dynamics Studio.

## Deployment

This repository is configured for Render via `render.yaml` and a multi-stage Docker build.

The application is deployed as a single web service: Vite builds the React frontend, FastAPI serves the compiled frontend and API from one origin, and WebSockets use the same public host.

### Optional environment variables

- `FRED_API_KEY`: enables the FRED connector.
- `OLLAMA_BASE_URL`: points Backgrounder AI to a network-accessible Ollama-compatible endpoint. A cloud deployment cannot reach Ollama running only on a local laptop.
- `OLLAMA_MODEL`: preferred Ollama model.

### Persistence

The current classroom/assignment store uses SQLite. On Render's free plan the filesystem is ephemeral, so data can reset after redeploys/restarts. For durable institutional use, migrate persistence to Postgres or use a paid persistent disk and set `ECONLAB_DB` to the mounted path.
