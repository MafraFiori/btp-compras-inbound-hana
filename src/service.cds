using {Btp.ibp.compras.inbound as ComprasInbound} from '../src/db/schema';

service SaidaDados {
    entity SaidaComprasInbound as projection on ComprasInbound.SaidaComprasInbound;
}
