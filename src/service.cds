using {IBP_COMPRASINBOUND as ComprasInbound} from '../src/db/schema';

@path: '/ComprasInbound'

service comprasInboundService {
    entity retornoComprasInbound as projection on ComprasInbound.SaidaComprasInbound

    function ComprasInboundCall() returns {
        Success : Boolean
    };
}

/*service SaidaDados {
    entity SaidaComprasInbound   as projection on ComprasInbound.SaidaComprasInbound;
}
*/

service EntradaDados {
    entity LOC_EXT               as select from ComprasInbound.LOC_EXT;
    entity MARC_EXT              as select from ComprasInbound.MARC_EXT;
    entity MARC                  as select from ComprasInbound.MARC;
    entity MARA_EXT              as select from ComprasInbound.MARA_EXT;
    entity MDBS                  as select from ComprasInbound.MDBS;
    entity MDLA                  as select from ComprasInbound.MDLA;
    entity PARAMETROS            as select from ComprasInbound.PARAMETROS;
    entity TIMEPRF               as select from ComprasInbound.TIMEPRF;
    entity EKKO                  as select from ComprasInbound.EKKO;
    entity EBAN                  as select from ComprasInbound.EBAN;
    entity T001W                 as select from ComprasInbound.T001W;
    entity SOSHEAD               as select from ComprasInbound.SOSHEAD;
    entity SaidaCompraNew        as select from ComprasInbound.SaidaCompraNew;
}
