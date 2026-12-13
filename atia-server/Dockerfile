FROM python:3.13-slim
ENV PYTHONUNBUFFERED=1 ATIA_MODE=firebase HOST=0.0.0.0 PORT=8765
WORKDIR /app
COPY requirements.txt requirements-firebase.txt ./
RUN pip install --no-cache-dir -r requirements-firebase.txt && useradd --create-home --uid 10001 atia
COPY --chown=atia:atia engine.py growth.py skills.py world.py ./
COPY --chown=atia:atia data ./data
COPY --chown=atia:atia web ./web
USER atia
EXPOSE 8765
CMD ["python","engine.py"]
