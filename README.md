# Skillspace — Student Workshop Registration

A MERN application for publishing workshops, registering students, tracking seats, and viewing registrations.

## Project structure

```text
student_workshop/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── models/
│   │   ├── Registration.js
│   │   └── Workshop.js
│   ├── routes/
│   │   ├── registrations.js
│   │   └── workshops.js
│   └── server.js
├── .env.example
├── package.json
├── render.yaml
└── README.md
```

## Run locally

1. Install Node.js 18 or newer and create a MongoDB Atlas cluster.
2. In Atlas, create a database user and allow the IP address your app will connect from in **Network Access**.
3. Copy `.env.example` to `.env`, then set `MONGODB_URI` to the Atlas connection string. Replace the placeholders and URL-encode special characters in the database password.
4. Install dependencies and start the development servers:

   ```sh
   npm install
   npm run dev
   ```

5. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to Express on port 5000.

Build the React app and run the production Express server with `npm run build` followed by `npm start`.

## API

All responses are JSON. Validation errors return `400`; duplicate student/workshop registrations and full workshops return `409`; missing records return `404`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service and MongoDB connection status |
| `GET` | `/api/workshops` | List workshops, ordered by date |
| `POST` | `/api/workshops` | Add a workshop |
| `GET` | `/api/workshops/:id/registrations` | List students registered for a workshop |
| `DELETE` | `/api/workshops/:id` | Delete a workshop and its registrations |
| `POST` | `/api/registrations` | Register a student and reserve a seat |

Create a workshop with:

```json
{
  "name": "Build your first website",
  "trainerName": "Alex Morgan",
  "date": "2027-02-15",
  "availableSeats": 24
}
```

Register a student with:

```json
{
  "studentName": "Sam Lee",
  "rollNumber": "MCA-2027-014",
  "workshopId": "WORKSHOP_MONGODB_ID"
}
```

The API reserves seats atomically, rejects registrations when a workshop is full, and allows a roll number to register only once per workshop.

## Deploy to Render

The included `render.yaml` configures one Render web service. Push this project to a GitHub repository, create a **Blueprint** in Render for that repository, and set the `MONGODB_URI` environment variable when prompted. Render builds the Vite frontend and serves it from Express.

In MongoDB Atlas, configure **Network Access** so the Render service can reach the cluster. Render's outbound addresses depend on the service and plan; for a student/demo deployment you can allow `0.0.0.0/0` in Atlas, but use a strong database password and restrict access where possible. Never commit `.env` or publish the Atlas connection string.
