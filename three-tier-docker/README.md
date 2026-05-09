# Three-tier app (Docker Compose) + Terraform (Docker/nginx lab)

This repo has **two separate exercises**:

1. **Terraform** (`../` — same folder as `main.tf`): provisions a single **nginx** container via the Docker Terraform provider ([`kreuzwerker/docker`](https://registry.terraform.io/providers/kreuzwerker/docker/latest/docs)).
2. **Three-tier stack** (**this folder**): **PostgreSQL → Node.js API → nginx frontend**, orchestrated by **Docker Compose**.

Do the Terraform steps first if your assignment expects **Terraform documentation** and `terraform validate/plan/apply/destroy`; then continue with Compose for the full three-tier demo.

---

## Prerequisites

Install and start **Docker Desktop** (Windows) or Docker Engine, and install **Terraform** (`>= 1.5`). Use **PowerShell** below; paths assume your workspace root is the `terraform` folder that contains **`main.tf`** and the **`three-tier-docker`** subdirectory.

Check tools:

```powershell
docker version
docker compose version
terraform version
```

---

## Sequential runbook (do these in order)

### Part A — Terraform: single nginx container

Run every command **from the `terraform` root** (the directory that contains `main.tf`, **`not`** inside `three-tier-docker`).

**Note:** Terraform’s default **`host_port`** is **8080**, which clashes with this project’s Compose frontend default. Use **`9080`** for the Terraform nginx container so nothing conflicts.

```powershell
# Step 1 — Go to Terraform project root (folder with main.tf)
cd C:\Users\Raihan\Favorites\Ostad-DevOps-Batch-08-Module-13-Assignment\terraform

# Step 2 — Download providers and modules metadata
terraform init

# Step 3 — Lint the configuration (optional but good for submissions)
terraform validate

# Step 4 — Preview changes (Terraform nginx on host port 9080)
terraform plan -var="host_port=9080"

# Step 5 — Apply (creates nginx container)
terraform apply -var="host_port=9080" -auto-approve

# Step 6 — Sanity check nginx (grab a screenshot for your Terraform validation report if required)
curl.exe http://127.0.0.1:9080/
```

Open **http://localhost:9080/** in a browser to confirm Terraform-managed nginx responds.

---

### Part B — Docker Compose: three-tier application

You can keep Terraform nginx on **9080** and Compose on **8080** at the same time. If you want only the three-tier stack running, go back to the terraform root after **Part A** and run `terraform destroy -var="host_port=9080" -auto-approve` **before** continuing.

```powershell
# Step 7 — Switch into the Compose project folder
cd C:\Users\Raihan\Favorites\Ostad-DevOps-Batch-08-Module-13-Assignment\terraform\three-tier-docker

# Step 8 — Secrets / config file (never commit .env — only commit .env.example)
Copy-Item .env.example .env
notepad .env

# Step 9 — In .env: set DB_PASSWORD at minimum. Optional: FRONTEND_PORT (default 8080), DB_USER, DB_NAME, DEMO_MESSAGE.

# Step 10 — Build images and run stack with three backend replicas (horizontal scaling demo)
docker compose up -d --build --scale backend=3

# Step 11 — Confirm all containers (screenshot assignment evidence here)
docker compose ps

# Step 12 — Hit the API through the published frontend port (default 8080)
curl.exe http://127.0.0.1:8080/api/health
curl.exe http://127.0.0.1:8080/api/items

# Step 13 — Open the UI in a browser; use “Reload list” and watch servedBy change across replicas
# Browser: http://localhost:8080   (or your FRONTEND_PORT)

# Step 14 — Logs (optional, for validation report)
docker compose logs backend --tail 50
docker compose logs frontend --tail 20
docker compose logs db --tail 20
```

---

### Part C — Cleanup (after screenshots / assignment)

```powershell
# Step 15 — Stop three-tier stack and remove Postgres volume (full reset for this compose project)
cd C:\Users\Raihan\Favorites\Ostad-DevOps-Batch-08-Module-13-Assignment\terraform\three-tier-docker
docker compose down -v

# Step 16 — Remove Terraform-provisioned nginx container (from terraform root)
cd C:\Users\Raihan\Favorites\Ostad-DevOps-Batch-08-Module-13-Assignment\terraform
terraform destroy -var="host_port=9080" -auto-approve
```

---

## What each tier does (Compose stack)

| Tier | Role | Host exposure |
|------|------|----------------|
| **Frontend** | nginx + static HTML; proxies `/api/*` to `backend` | **`FRONTEND_PORT` → 80** (default **8080**) |
| **Backend** | Node.js API on **3000** | Internal only (`expose`) |
| **Database** | PostgreSQL **5432** | Internal only; data in named volume **`pgdata`** |

---

## Steps to finish your assignment (aligned to the runbook)

Complete these in order and capture evidence as you go.

1. **Terraform documentation** — In your report, document **Part A**: `terraform init`, `validate`, `plan`, `apply`, and `destroy`, and briefly describe what `main.tf` / `providers.tf` do (Docker provider, `docker_image`, `docker_container`, port mapping). Mention you used **`-var="host_port=9080"`** to avoid clashing with Compose on **8080**.
2. **Compose / “manifest” folder** — Zip or link the **`three-tier-docker/`** tree: `docker-compose.yml`, `frontend/`, `backend/`, `db/init.sql`, **`.env.example`** (no **`.env`** with real secrets).
3. **Networking** — Note in writing: only the **frontend** port is published; API and DB use Compose network names **`backend`** and **`db`**.
4. **Scaling & limits** — Show **Step 10** and **`docker compose ps`** (Step 11) with **three** healthy `backend` containers; show UI **`servedBy`** changing on **Step 13**. Point to **`mem_limit`** in `docker-compose.yml`.
5. **Validation report** — Screenshots or logs: **Step 6** (Terraform nginx on **9080**) if required; **Steps 11–13** (Compose health + browser + optional `curl`).
6. **Cleanup confirmation** — Screenshots or terminal output for **Step 15** and **Step 16** (no stray containers from this project).
7. **Submit** — Per course instructions (PDF + repo/ZIP).

---

## Troubleshooting

| Issue | What to try |
|--------|-------------|
| Port already in use | Terraform: use **`-var="host_port=9080"`** (or another free port). Compose: set **`FRONTEND_PORT`** in `.env`. |
| `Set DB_PASSWORD in .env` | Complete **Steps 8–9** and set **`DB_PASSWORD`** in `.env`. |
| Backends not healthy | `docker compose logs backend`. |
| DB seed not applied | Init SQL runs only on first volume create; use **`docker compose down -v`** then **Step 10** again (deletes DB data). |

---

## File map

| Location | Purpose |
|----------|---------|
| `../main.tf`, `../providers.tf`, `../variables.tf`, `../outputs.tf` | Terraform Docker/nginx lab |
| `docker-compose.yml` | Three-tier orchestration |
| `.env.example` | Template for secrets (copy to `.env`) |
