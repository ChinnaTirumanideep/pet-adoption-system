# Pet Adoption — Spring Boot + React

Simple pet adoption platform with a Spring Boot backend and a React + Vite frontend.

**Repository layout**

- [backend](backend): Spring Boot application (Maven)
- [frontend](frontend): React app (Vite)
- [uploads](uploads): stored file uploads (images)

**Quick summary**

- Backend: REST API providing authentication, pet management, and adoption requests.
- Frontend: React UI that consumes backend API.

**Prerequisites**

- Java 17 (matches `<java.version>` in [backend/pom.xml](backend/pom.xml)).
- Maven (the repo includes the Maven wrapper). On Windows use `mvnw.cmd`.
- Node 18+ and npm/yarn for the frontend.
- PostgreSQL for production/local DB (the project uses Postgres by default).

**Backend — run locally**

1. Configure database credentials in [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties). Replace the password and DB name with your own values.
2. From the repository root run (Windows PowerShell):

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Or build and run the jar:

```powershell
cd backend
.\mvnw.cmd package
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

Default backend port: `8080` (see `server.port` in [application.properties](backend/src/main/resources/application.properties)).

Notes:

- DB: default JDBC URL is `jdbc:postgresql://localhost:5432/pet_adoption_db` — create that DB or update the URL.
- File uploads are saved to the `uploads/` directory (ensure it exists and is writable).

**Frontend — run locally**

1. Install deps and start dev server:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses Vite; dev server typically runs on port `5173` (see `vite` output). Configure the API base URL in `src/api/api.js` if needed.

**API Endpoints (summary)**
Auth:

- `POST /api/auth/register` — register new user
- `POST /api/auth/login` — login

Pets (`/api/pets`):

- `GET /api/pets` — list pets
- `GET /api/pets/available` — list available pets
- `GET /api/pets/{id}` — get pet by id
- `POST /api/pets/upload` — upload pet image (multipart)
- `POST /api/pets` — create a pet
- `PUT /api/pets/{id}` — update a pet
- `DELETE /api/pets/{id}` — delete a pet

Adoptions (`/api/adoptions`):

- `POST /api/adoptions/request` — create adoption request
- `GET /api/adoptions/user/{userId}` — requests for a user
- `GET /api/adoptions/all` — all adoption requests
- `POST /api/adoptions/{id}/approve` — approve request
- `POST /api/adoptions/{id}/reject` — reject request

The above endpoints are implemented in the controllers under [backend/src/main/java/com/petadoption/backend/controller](backend/src/main/java/com/petadoption/backend/controller).

**Configuration & notes**

- Security: the project includes basic Spring Security dependencies; check [backend/src/main/java/com/petadoption/backend/config/SecurityConfig.java](backend/src/main/java/com/petadoption/backend/config/SecurityConfig.java) for auth setup.
- Change `spring.jpa.hibernate.ddl-auto` in [application.properties](backend/src/main/resources/application.properties) to `validate` or `none` for production.
- Secrets: do not commit production DB passwords — prefer environment variables or a secrets manager.

**Testing**

- Backend tests: `cd backend && .\mvnw.cmd test`

**Development tips**

- If images fail to load, verify the `uploads/` folder exists and `spring.servlet.multipart` sizes in [application.properties](backend/src/main/resources/application.properties).
- Update the frontend API base URL in `frontend/src/api/api.js` when backend is hosted on a different origin.

**Contributors & license**

- Add contributor and license info here as needed.

---

Generated README — contains setup/run instructions and API surface based on project sources.
