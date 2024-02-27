namespace Btp.ibp.compras.inbound;

@cds.persistence.exists
entity SaidaComprasInbound {
  key periodenddate : String(8);
  key perioddesc    : String(100);
  key matnr         : Material;
  key werks         : String(4);
  key lifnr         : String(10);
      sourceid      : String(60);
      fixamdbs      : Decimal(13, 3);
      fixamdla      : Decimal(13, 3);
      fixaeban      : Decimal(13, 3);      
      fixatotal     : Decimal(13, 3);
      naofixamdbs   : Decimal(13, 3);
      naofixamdla   : Decimal(13, 3);      
      naofixaeban   : Decimal(13, 3);
      fonteAnonima  : String(1);
}

@cds.persistence.exists
entity LOC_EXT : mandt {
  key locno    : String(20);
      lifnr    : String(10);
      nodetype : String(3);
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