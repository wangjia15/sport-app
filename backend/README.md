# Sport App Backend

Spring Boot application for sport and health tracking.

## Tech Stack

- Spring Boot 3.2.0
- Java 17
- MyBatis-Plus 3.5.4
- SQLite Database
- JWT Authentication
- Spring Security

## Getting Started

### Prerequisites

- Java 17 or higher
- Maven 3.6+

### Development Setup

1. **Build the project:**
   ```bash
   ./mvnw clean compile
   ```

2. **Run the application:**
   ```bash
   ./mvnw spring-boot:run
   ```

3. **Run tests:**
   ```bash
   ./mvnw test
   ```

### API Endpoints

The API is available at `http://localhost:8080/api`

#### Health Check
- `GET /api/actuator/health` - Application health status

#### Authentication (Coming Soon)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Token refresh

#### Exercise Tracking (Coming Soon)
- `GET /api/exercises` - Get user exercises
- `POST /api/exercises` - Create exercise session

### Configuration

Key configuration options in `application.yml`:

- **Database**: SQLite file location
- **JWT**: Secret key and token expiration
- **Server**: Port and context path
- **Logging**: Debug levels for development

### Database

The application uses SQLite with the following features:

- File-based database (no external server required)
- MyBatis-Plus for ORM and query building
- Automatic schema creation
- Logical delete support

### Security

- JWT-based authentication
- Spring Security configuration
- Password encryption
- Role-based access control

## Project Structure

```
src/main/java/com/sportapp/
├── controller/     # REST API controllers
├── service/        # Business logic services
├── entity/         # Database entities
├── mapper/         # MyBatis-Plus mappers
├── dto/            # Data transfer objects
├── config/         # Configuration classes
├── security/       # Security and JWT components
└── utils/          # Utility classes
```

## Development

- **Hot reload**: Enabled with Spring Boot DevTools
- **Profiles**: `dev` for development, `prod` for production
- **Logging**: Detailed logging in development mode

## Building for Production

```bash
./mvnw clean package -Pprod
java -jar target/sport-app-backend-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod
```