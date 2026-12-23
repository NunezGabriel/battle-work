# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
COPY src src
# La cache de Maven se conserva entre builds; "package" tambien ejecuta los tests.
RUN --mount=type=cache,target=/root/.m2 mvn -B -ntp package
RUN java -Djarmode=tools -jar target/battlework.jar extract --destination target/app

FROM eclipse-temurin:25-jre-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
RUN chown app:app /app
USER app
COPY --from=build /app/target/app .
# Arranque de ensayo, sin base de datos: guarda en app.aot las clases ya cargadas para que el
# arranque real gaste mucho menos CPU. Los valores de esta linea solo existen durante el build.
RUN DB_PASSWORD=ensayo JWT_SECRET=solo-para-el-arranque-de-ensayo-del-build \
    java -XX:AOTCacheOutput=app.aot -XX:+UseSerialGC -Dspring.context.exit=onRefresh \
    -Dspring.flyway.enabled=false -Dspring.jpa.hibernate.ddl-auto=none \
    -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
    -Dspring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect \
    -jar battlework.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:AOTCache=app.aot", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:MaxRAMPercentage=50", "-jar", "battlework.jar"]
