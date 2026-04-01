# FoodSave - Smart Food Waste Reduction Platform

a platform where restaurants, bakeries, and canteens can list surplus food at discounted prices. nearby users can discover these deals in real time, reserve what they want, and pick it up within a given time window.

vendors recover costs, users get affordable meals, and food waste goes down.

## team

- Vivek R
- Manjri Malhotra
- Sai Bharath Besta
- Sai Vineesh
- Abdul Muqtadir

## tech stack

- **frontend**: react (next.js)
- **backend**: node.js with express
- **database**: postgresql
- **containerization**: docker + docker-compose

## project structure

```
foodsave/
├── client/          # next.js frontend
├── server/          # express backend
│   ├── modules/     # modular monolith - each subsystem is a module
│   │   ├── users/
│   │   ├── listings/
│   │   ├── discovery/
│   │   ├── reservations/
│   │   ├── payments/
│   │   ├── notifications/
│   │   └── dashboard/
│   ├── shared/      # shared utilities, middleware, db config
│   └── index.js     # entry point
├── docker-compose.yml
└── README.md
```

## running the project

### prerequisites
- docker and docker-compose installed on your machine

### steps

1. clone the repo
```bash
git clone <repo-url>
cd foodsave
```

2. start everything with docker
```bash
docker-compose up --build
```

3. the app will be available at:
   - frontend: http://localhost:3000
   - backend api: http://localhost:5000
   - postgresql: localhost:5432

4. (optional) seed demo data for testing
```bash
docker-compose exec server node seed.js
```
this creates two demo accounts:
- vendor: ravi@demo.com / password123
- consumer: priya@demo.com / password123

5. to stop everything
```bash
docker-compose down
```

## architecture

we went with a **modular monolith** approach. each subsystem is a separate module with its own routes, controllers, and repository. modules communicate through an internal event bus (observer pattern) and never directly access each other's database tables.

this keeps things simple to develop and deploy while maintaining clean boundaries. if we ever need to break out a module into its own service, the boundaries are already there.

## key design decisions

1. modular monolith over microservices - simpler to develop and maintain for a small team
2. websockets for real time listing updates - new deals show up within 30 seconds
3. self-serve vendor onboarding with automated guardrails - fast signup but quality control
4. online-only payments via phonepe business - reduces no-shows, builds vendor trust
5. static consumer qr code for pickup - one qr per user, simple and reliable
