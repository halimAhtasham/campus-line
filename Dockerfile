# 1. build the website
FROM node:24-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. put it inside the Java app
FROM maven:3.9-eclipse-temurin-21 AS app
WORKDIR /app
COPY pom.xml ./
RUN mvn -B -q dependency:go-offline
COPY src ./src
COPY --from=web /web/dist ./src/main/resources/static
RUN mvn -B -q package -DskipTests

# 3. run it, sized for a small free server
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=app /app/target/*.jar app.jar
ENV SPRING_PROFILES_ACTIVE=prod
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC"
USER 1000
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
