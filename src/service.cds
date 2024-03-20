using {IBP_COMPRASINBOUND as ComprasInbound} from '../src/db/schema';
@path: '/comprasInboundService'
service comprasInboundService {
    entity SaidaComprasInbound as projection on ComprasInbound.SaidaComprasInbound
    function ComprasInboundCall() returns {
        Success : Boolean
    };
}

//using {IBP_COMPRASINBOUND as ComprasInbound} from '../src/db/schema';
//service SaidaDados {
//    entity SaidaComprasInbound as projection on ComprasInbound.SaidaComprasInbound;
//}

service EntradaDados {
    entity COMPRANEW           as select from ComprasInbound.COMPRANEW;
}