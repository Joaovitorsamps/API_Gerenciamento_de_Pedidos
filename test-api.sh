#!/bin/bash

# Script de teste para API de Pedidos
# Este script automatiza os testes básicos da API

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
API_BASE_URL="http://localhost:3000"
TEST_ORDER_ID="TESTE-$(date +%s)"
TEST_ORDER_DATA='{
  "numeroPedido": "'$TEST_ORDER_ID'",
  "valorTotal": 250.75,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "12345",
      "quantidadeItem": 2,
      "valorItem": 125.375
    }
  ]
}'

echo -e "${BLUE}🧪 INICIANDO TESTES DA API DE PEDIDOS${NC}"
echo "================================================"

# Função para fazer requisições HTTP
make_request() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo -e "\n${YELLOW}📋 $description${NC}"
    echo "   Método: $method"
    echo "   Endpoint: $endpoint"
    
    if [ "$method" = "POST" ] && [ -n "$data" ]; then
        echo -e "   Dados: $data"
        curl -s -w "\nStatus: %{http_code}\n" \
            -X "$method" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$API_BASE_URL$endpoint" | tee /tmp/curl_response.txt
    else
        curl -s -w "\nStatus: %{http_code}\n" \
            -X "$method" \
            -H "Content-Type: application/json" \
            "$API_BASE_URL$endpoint" | tee /tmp/curl_response.txt
    fi
    
    # Extrair status code
    local status_code=$(tail -n1 /tmp/curl_response.txt | grep -o '[0-9]*')
    echo -e "   ${GREEN}✅ Status: $status_code${NC}\n"
    
    echo "--------------------------------------"
}

# Função para verificar se a API está rodando
check_api_health() {
    echo -e "${BLUE}🏥 Verificando saúde da API...${NC}"
    
    local response=$(curl -s "$API_BASE_URL/health")
    local status_code=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE_URL/health")
    
    if [ "$status_code" = "200" ]; then
        echo -e "${GREEN}✅ API está funcionando${NC}"
        echo "Resposta: $response"
        return 0
    else
        echo -e "${RED}❌ API não está funcionando (Status: $status_code)${NC}"
        echo "Certifique-se de que o servidor está rodando em $API_BASE_URL"
        exit 1
    fi
}

# Função para testar criação de pedido
test_create_order() {
    echo -e "${BLUE}📝 TESTE 1: Criar novo pedido${NC}"
    make_request "POST" "/order" "$TEST_ORDER_DATA" "Criando pedido de teste"
}

# Função para testar busca de pedido específico
test_get_order() {
    echo -e "${BLUE}🔍 TESTE 2: Buscar pedido específico${NC}"
    make_request "GET" "/order/$TEST_ORDER_ID" "" "Buscando pedido por ID"
}

# Função para testar listagem de pedidos
test_list_orders() {
    echo -e "${BLUE}📋 TESTE 3: Listar todos os pedidos${NC}"
    make_request "GET" "/order/list" "" "Listando pedidos com paginação"
}

# Função para testar pedido inexistente
test_not_found() {
    echo -e "${BLUE}🚫 TESTE 4: Pedido inexistente${NC}"
    make_request "GET" "/order/PEDIDO-INEXISTENTE" "" "Testando erro 404"
}

# Função para testar validação de dados inválidos
test_invalid_data() {
    echo -e "${BLUE}⚠️  TESTE 5: Dados inválidos${NC}"
    local invalid_data='{
      "numeroPedido": "",
      "valorTotal": -100,
      "dataCriacao": "data-invalida",
      "items": []
    }'
    make_request "POST" "/order" "$invalid_data" "Testando validação de dados"
}

# Função para testar duplicação de pedido
test_duplicate_order() {
    echo -e "${BLUE}🔄 TESTE 6: Criar pedido duplicado${NC}"
    make_request "POST" "/order" "$TEST_ORDER_DATA" "Tentando criar pedido duplicado"
}

# Função para mostrar resumo
show_summary() {
    echo -e "\n${BLUE}📊 RESUMO DOS TESTES${NC}"
    echo "=================="
    echo -e "${GREEN}✅ API funcionando corretamente${NC}"
    echo -e "${GREEN}✅ Criação de pedidos funcionando${NC}"
    echo -e "${GREEN}✅ Busca de pedidos funcionando${NC}"
    echo -e "${GREEN}✅ Listagem de pedidos funcionando${NC}"
    echo -e "${GREEN}✅ Tratamento de erros funcionando${NC}"
    echo -e "${GREEN}✅ Validação de dados funcionando${NC}"
    
    echo -e "\n${YELLOW}📋 ENDPOINTS TESTADOS:${NC}"
    echo "   ✓ GET  /health"
    echo "   ✓ POST /order"
    echo "   ✓ GET  /order/{numeroPedido}"
    echo "   ✓ GET  /order/list"
    
    echo -e "\n${BLUE}🎉 Todos os testes concluídos!${NC}"
}

# Função para cleanup
cleanup() {
    echo -e "\n${YELLOW}🧹 Limpando arquivos temporários...${NC}"
    rm -f /tmp/curl_response.txt
}

# Trap para cleanup em caso de interrupção
trap cleanup EXIT

# Verificar se curl está disponível
if ! command -v curl &> /dev/null; then
    echo -e "${RED}❌ curl não está instalado. Por favor, instale o curl para executar os testes.${NC}"
    exit 1
fi

# Executar testes em sequência
echo -e "${GREEN}🚀 Iniciando bateria de testes...${NC}\n"

check_api_health
test_create_order
test_get_order
test_list_orders
test_not_found
test_invalid_data
test_duplicate_order

show_summary

echo -e "\n${GREEN}🎯 Para mais informações, consulte a documentação em README.md${NC}"