FROM openjdk:21-slim

WORKDIR /app

# Copy Maven wrapper and pom
COPY backend/mvnw .
COPY backend/.mvn .mvn
COPY backend/pom.xml .

# Download dependencies
RUN ./mvnw dependency:resolve

# Copy source code
COPY backend/src src

# Build application
RUN ./mvnw clean package -DskipTests

# Use lightweight runtime image
FROM openjdk:21-slim
WORKDIR /app

# Copy jar from builder
COPY --from=0 /app/target/*.jar app.jar

# Create uploads directory
RUN mkdir -p /app/uploads

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/user/courses || exit 1

# Run application
ENTRYPOINT ["java", "-jar", "app.jar"]
