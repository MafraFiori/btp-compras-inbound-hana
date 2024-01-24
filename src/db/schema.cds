namespace Btp.ibp.compras.inbound;

entity SaidaComprasInbound {   
    prdid: String(18);
    locfr: String(4);
    locid: String(4);
    tinvalid: String(1);
    tleadtime: String(1);
    custo: String(10);
    periodenddate: Date;
    ratio: String(3);
}


@cds.persistence.exists
entity EORD {
  key matnr : String(18);
  key werks : String(4);
  key zeord : String(5);
      ebeln : String(10);
      ebelp : String(5);
      eortp : String(1);
      lifnr : String(10);
}