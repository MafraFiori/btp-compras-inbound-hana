# IBP - Outbound Purchase

![gb](./sample-img.jpg)

<html>
   <!-- <center style="background-color:#F8F8F8"> -->

Criação

Os documentos de compra são gerados no ERP fixados pelos planejadores de compra que devem ser consolidados e enviados para o sistema SAP IBP. 
A lógica de desenvolvimento será implementada na camada KYMA do BTP. Os dados de entrada devem ser provenientes do S4 Hana e expostos ao BTP por meio do SDA. O resultado dessa lógica será disponibilizado por meio de uma API, que será consumida pelo CPI-DS com as informações do plano de compras a serem enviadas para o SAP IBP.
Todos os documentados com flag de fixos no ambiente ERP devem ser enviados para o SAP IBP para que sejam considerados como documentos firmes no planejamento.
Os tipos de documentos, pedidos de compra, requisições de compra, contratos, programas de remessa devem ser contemplados.


[Especificação Funcional IBP](https://docs.google.com/document/d/1jRR9cMC1Pqv68LLK3yLGsjGsd1yccyX7/edit#heading=h.gjdgxs)
​

### Logic Flow

Abaixo diagrama que demonstra a lógica existente no MS:

![gb](./LogicFlow.jpg)


## Feature


## Getting Started

​

### Tecnologias utilizadas

![javascript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![node](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![cap](https://img.shields.io/badge/CAP-0FAAFF?style=for-the-badge&logo=sap&logoColor=white)

- Node.js version: 20
  ​

### Instalação

​Clone o projeto

```bash
  git clone https://github.com/grupoboticario/btp-compras-inbound-hana.git
```

Entre no diretório do projeto

```bash
  cd btp-compras-inbound-hana
```

Instale as dependências

```bash
  npm install
```

Inicie o servidor

```bash
  npm run start
```

​

### Execução

#### Variáveis de Ambiente

​
Para rodar esse projeto localmente, você vai precisar criar o arquivo `default-env.json` seguindo o modelo:

**Observação:** Necessário solicitar credenciais BTP, e os dados de conexão do IBP. A senha do usuário do IBP deve ser informada em base64 no arquivo porque ela tem caracteres especiais.

```json
{
    "TARGET_CONTAINER": "ibpInbound",    
    "VCAP_SERVICES": {
        "hana": [
            {
                "name": "ibpInbound",
                "plan": "hdi-shared",
                "type": "hana",
                "label": "hana",
                "tags": [
                    "hana",
                    "database",
                    "relational"
                ],
                "credentials": {
                }
                "instance_guid": "f4a4f8c5-cbec-4361-abaa-f5f23070dcc3",
                "instance_name": "btp-ibp-fontecompra-db",
                "plan": "hdi-shared",
                "name": "ibpCompra",
                "type": "hana",
                "label": "hana",
                "tags": [
                    "hana",
                    "database",
                    "relational"
                ]
            }
        ]
    }
}
```

#### APIS / Schema:

Geração tabela compras inbound:

| Campo                         | Tipo             | Descrição                        |
| :---------------------------- | :--------------- | :------------------------------- |
| `periodenddate`               | `String(8)`      | Data Final                       |
| `perioddesc`                  | `String(100)`    | Descrição do periodo             |
| `matnr`                       | `Material`       | Material                         |
| `werks`                       | `String(4)`	     | Centro                           |
| `lifnr`                       | `String(10)`     | Fornecedor                       |
| `sourceid`                    | `String(60)`     | Id Fonte                         |
| `fixamdbs`                    | `Decimal(13,3)`  | Qt. Fixa MDBS                    |
| `fixamdla`                    | `Decimal(13,3)`  | Qt. Fixa MDLA                    |
| `fixaeban`                    | `Decimal(13,3)`  | Qt. Fixa EBAN                    |
| `fixatotal`                   | `Decimal(13,3)`  | Qt. Fixa Total                   |
| `naofixamdbs`                 | `Decimal(13,3)`  | Qt. não Fixa MDBS                |
| `naofixamdla`                 | `Decimal(13,3)`  | Qt. não Fixa MDLA                |
| `naofixaeban`                 | `Decimal(13,3)`  | Qt. não Fixa EBAN                |
| `fonteAnonima`                | `String(1)`      | Fonte Anonima                    | 
| `kfDestino`                   | `String(1)`      | Key Figure destino               |


**Observação:** O código do material enviado pelo IBP não possui os zeros à esquerda. No MS há um tratamento para incluí-los para fazer a seleção nas tabelas de materiais SAP

## Leituras Cross CAP
Neste desenvolvimento houve a necessidade de acessar a tabela compras New gerada pela execução do desenvolvimento btp-ibp-fontecompra-new:

![gb](./CrossCap.jpg)

Seleção de dados:

No diretório Repository estão todas as leituras necessárias para compor a tabela de saída:

![gb](./Repository.jpg)

Sinonimos utilizados:

![gb](./Synon.jpg)

## Environments

| Environment | URL Kyma BTP                                                  |
| ----------- | ------------------------------------------------------------- |
| DEV         | <https://ibp-compras-inbound.ad85f08.kyma.ondemand.com>       |
| HML         | <https://ibp-compras-inbound.ad85f08.kyma.ondemand.com>       |
| PRD         | <https://ibp-compras-inbound.c-25cfdf3.kyma.ondemand.com>     |

   </center>
</html>

## Parâmetros

Os parametros entrada serão determinados através dos valores lidos na tabela PARAMETROS.