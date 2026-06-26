# Load Test

## Descrição

    Script de load-test para as Apis,
    




## Rodando na minha máquina

    Com o K6 devidamente instalado, basta executar o seguinte comando:

    ```
    k6 run --out statsd --config config.json load-test.js
    ```

    É possível utilizar o monitoramento do DataDog para visualizar os resultados do teste, basta executar o script:
    ```
    docker-compose -f docker-compose.yaml \
    run --rm load-test run --out statsd \
    -e TARGET_HOST=https://localhost:8080 \
    -e AUTH_HOSTNAME=https://localhost:8080 \
    -e USER_EMAIL=teste@gmail.br \
    --tag test_run_id=loadteste \
    --config load-test-config.json load-test.js
    ```
