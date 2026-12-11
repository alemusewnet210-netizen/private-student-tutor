# Student-tutor API

The server connects to MongoDB database `student-tutor_db` by default. Set
`MONGO_URI` to the MongoDB host/credentials and `MONGO_DB_NAME` to override the
database name. Actor accounts are stored in the collections shown in Compass;
supporting application data uses `admins`, `listings`, and `bookings`.

## Actor collections

All actor records have `name`, unique `email`, a bcrypt `passwordHash`, `phone`,
`city`, `isVerified`, `status`, and automatic `createdAt`/`updatedAt` fields.
Passwords are never returned by the API.

- `students`: `gradeLevel`, `subjectsInterested`, `learningMode`, `learningGoals`
- `tutors`: `bio`, `subjects`, `qualifications`, `experienceYears`, `hourlyRate`,
  `learningModes`, `availability`, `rating`
- `train centers`: `address`, `description`, `accreditation`, `programs`,
  `instructors`, `rating`
- `admins`: `accessLevel` (`support`, `operations`, or `superadmin`)

### Example documents

Student:

```json
{
  "name": "Abebe Kebede",
  "email": "student@scholarbridge.edu",
  "gradeLevel": "Grade 11",
  "subjectsInterested": ["Mathematics", "Physics"],
  "learningMode": "hybrid",
  "city": "Addis Ababa",
  "isVerified": true,
  "status": "active"
}
```

Tutor:

```json
{
  "name": "Dr. Hanna Tesfaye",
  "email": "tutor@scholarbridge.edu",
  "subjects": ["Mathematics", "Physics"],
  "qualifications": ["MSc Applied Mathematics"],
  "experienceYears": 8,
  "hourlyRate": 25,
  "learningModes": ["online", "in-person"],
  "city": "Addis Ababa",
  "isVerified": true,
  "status": "active"
}
```

Training center:

```json
{
  "name": "Addis STEM Academy",
  "email": "center@scholarbridge.edu",
  "city": "Addis Ababa",
  "address": "Bole, Addis Ababa",
  "accreditation": "Accreditation review pending",
  "programs": [
    {
      "title": "Python and Web Development",
      "subject": "Computer Science",
      "fee": 120,
      "capacity": 20,
      "enrolled": 6
    }
  ],
  "isVerified": true,
  "status": "active"
}
```

Administrator:

```json
{
  "name": "System Admin",
  "email": "admin@scholarbridge.edu",
  "accessLevel": "superadmin",
  "isVerified": true,
  "status": "active"
}
```

## Run locally

```powershell
cd server
npm install
npm start
```

In development, startup creates one example account in each actor collection
when that collection is empty, plus sample tutor/center listings. The demo
accounts use `Password123!`. Demo seeding is disabled when `NODE_ENV=production`.
Set a private `JWT_SECRET` before running in production.

The public API includes `GET /api/health`, `GET /api/listings`,
`POST /api/auth/register`, and `POST /api/auth/login`. Authenticated users can
read/update their profile through `/api/actors/me`; administrators can list all
actors through `GET /api/actors`. Registration supports `student`, `tutor`, and
`center`; administrator accounts are provisioned separately.
