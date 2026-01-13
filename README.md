# Book Rating Application

A full-stack web application for rating and reviewing books. Users can search for books using the Google Books API, import them to their library, rate them, write reviews, and organize them into reading lists.

## Features

- **User Authentication**: Secure JWT-based authentication with Spring Security
- **Book Management**: Search, import, and manage books from Google Books API
- **Ratings**: Rate books on a 1-5 star scale
- **Reviews**: Write detailed reviews with titles and content
- **Reading Lists**: Organize books into "Want to Read", "Currently Reading", and "Finished" lists
- **Book Search**: Search both your local library and Google Books
- **Responsive UI**: Modern React-based user interface

## Tech Stack

### Backend
- Java 17
- Spring Boot 3.2.0
- Spring Security with JWT
- Spring Data JPA
- PostgreSQL
- Maven

### Frontend
- React 18 with TypeScript
- React Router for navigation
- Axios for API calls
- CSS3 for styling

## Prerequisites

- Java 17 or higher
- Node.js 16 or higher
- PostgreSQL 12 or higher
- Maven 3.6 or higher

## Installation

### 1. Database Setup

Create a PostgreSQL database:

```bash
psql -U postgres
CREATE DATABASE bookrating;
\q
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Update `src/main/resources/application.properties` with your database credentials:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/bookrating
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

Optionally, add your Google Books API key (not required for basic functionality):

```properties
google.books.api.key=YOUR_API_KEY
```

Install dependencies and run:

```bash
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
```

The frontend will start on `http://localhost:3000`

## API Documentation

### Authentication Endpoints

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login and receive JWT token

### Book Endpoints

- `GET /api/books` - Get all books
- `GET /api/books/{id}` - Get book by ID
- `GET /api/books/search?keyword={keyword}` - Search books
- `POST /api/books` - Create a new book
- `PUT /api/books/{id}` - Update a book
- `DELETE /api/books/{id}` - Delete a book

### Google Books Endpoints

- `GET /api/google-books/search?query={query}` - Search Google Books
- `GET /api/google-books/{googleBooksId}` - Get Google Book details
- `POST /api/google-books/import/{googleBooksId}` - Import book from Google Books

### Rating Endpoints

- `GET /api/ratings/user/{userId}` - Get ratings by user
- `GET /api/ratings/book/{bookId}` - Get ratings for a book
- `POST /api/ratings` - Create or update a rating
- `DELETE /api/ratings/{id}` - Delete a rating

### Review Endpoints

- `GET /api/reviews/user/{userId}` - Get reviews by user
- `GET /api/reviews/book/{bookId}` - Get reviews for a book
- `POST /api/reviews` - Create a review
- `PUT /api/reviews/{id}` - Update a review
- `DELETE /api/reviews/{id}` - Delete a review

### Reading List Endpoints

- `GET /api/reading-list/user/{userId}` - Get user's reading list
- `GET /api/reading-list/user/{userId}/status/{status}` - Get reading list by status
- `POST /api/reading-list` - Add or update reading list item
- `DELETE /api/reading-list/user/{userId}/book/{bookId}` - Remove from reading list

## Usage

1. **Sign Up**: Create a new account at `/signup`
2. **Login**: Login with your credentials at `/login`
3. **Browse Books**: View all books in your library at `/books`
4. **Search Books**:
   - Switch to "Search Google Books" to find new books
   - Click "Import to Library" to add books to your collection
5. **Rate & Review**: Click on a book to view details, add ratings and reviews
6. **Manage Reading Lists**: Organize your books into reading lists

## Project Structure

```
book-project/
├── backend/
│   ├── src/main/java/com/bookrating/
│   │   ├── config/         # Security and app configuration
│   │   ├── controller/     # REST API controllers
│   │   ├── dto/           # Data Transfer Objects
│   │   ├── model/         # JPA entities
│   │   ├── repository/    # Data access layer
│   │   ├── security/      # JWT and security components
│   │   └── service/       # Business logic
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── context/       # React context (Auth)
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service layer
│   │   └── types/         # TypeScript type definitions
│   └── package.json
└── README.md
```

## Security

- Passwords are encrypted using BCrypt
- JWT tokens are used for authentication
- CORS is configured to allow frontend access
- SQL injection prevention through JPA
- XSS protection through input validation

## Future Enhancements

- Book recommendations based on ratings
- Social features (follow users, like reviews)
- Advanced search filters
- Book statistics and reading goals
- Export reading data
- Mobile application

## License

MIT License

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
