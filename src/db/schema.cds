namespace IBP_COMPRASINBOUND;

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
      kfDestino     : String(1);
}

@cds.persistence.exists
entity LOC_EXT : mandt {
  key locno    : String(20);
      lifnr    : String(10);
      nodetype : String(3);
}

@cds.persistence.exists
entity MARC_EXT : mandt {
  key matnr   : Material;
  key locno   : String(20);
      loctype : String(1);
}

@cds.persistence.exists
entity MARC : mandt {
  key matnr : Material;
  key werks : String(4);
      sobsl : String(2);
}

@cds.persistence.exists
entity MARA_EXT : mandt {
  key matnr : Material;
  key meins : String(3);
}

@cds.persistence.exists
entity EKKO : mandt {
  key ebeln : String(10);
      lifnr : String(10);
      loekz : String(1);
}

@cds.persistence.exists
entity PARAMETROS : mandt {
  key devclass : String(30);
  key param    : String(30);
  key seq      : String(3);
      sign     : String(1);
      opti     : String(2);
      low      : String(255);
      high     : String(255);
}

@cds.persistence.exists
entity TIMEPRF {
  key client          : String(3);
  key ibp_system_id   : String(10);
  key tpid            : String(10);
  key tplevel         : String(10);
  key periodid        : String(10);
      perioddesc      : String(100);
      periodstartdate : String(8);
      periodenddate   : String(8);
}

@cds.persistence.exists
entity SOSHEAD : mandt {
  key logsys    : String(10);
  key pp_sos_id : String(60);
      verid     : String(4);
      matnr     : Material;
}

@cds.persistence.exists
entity T001W : mandt {
  key werks : String(4);
      fabkl : String(2);
      ekorg : String(4);
      lifnr : String(10);
}

@cds.persistence.exists
entity EBAN : mandt {
  key banfn : String(10);
  key bnfpo : String(5);
      bstyp : String(1);
      pstyp : String(1);
      matnr : Material;
      werks : String(4);
      lfdat : String(8);
      fixkz : String(1);
      menge : Decimal(13, 3);
      lifnr : String(10);
      flief : String(10);
      ebakz : String(1);
      statu : String(1);
      webaz : Decimal(3, 0);
      rsnum : String(10);
      verid : String(4);
      loekz : String(1);
}

@cds.persistence.exists
entity MDBS : mandt {
  key ebeln : String(10);
  key ebelp : String(5);
  key etenr : String(4);
      bstyp : String(1);
      pstyp : String(1);
      fixkz : String(1);
      matnr : Material;
      werks : String(4);
      eindt : String(8);
      menge : Decimal(13, 3);
      dabmg : Decimal(13, 3);
      umrez : Decimal(5, 0);
      umren : Decimal(5, 0);
      meins : String(3);
      webaz : Decimal(3, 0);
      elikz : String(1);
      loekz : String(1);
}

@cds.persistence.exists
entity MDLA : mandt {
  key ebeln : String(10);
  key ebelp : String(5);
  key etens : String(4);
      bstyp : String(1);
      pstyp : String(1);
      matnr : Material;
      werks : String(4);
      eindt : String(8);
      menge : Decimal(13, 3);
      dabmg : Decimal(13, 3);
      umrez : Decimal(5, 0);
      umren : Decimal(5, 0);
      meins : String(3);
      webaz : Decimal(3, 0);
      elikz : String(1);
      loekz : String(1);
}

@cds.persistence.exists
entity COMPRANEW {
  key prdid           : String(20);
  key locid           : String(20);
  key logica          : String(1);
      sourceid        : String(66);
      sourcetype      : String(1);
      pminlotsize     : String(30);
      outputefficient : String(20);
      prounding       : String(30);
      lifnr           : String(10);
      pleadtime       : String(30);
      pleadtime2      : String(30);
      pratio          : String(30);
      notkz           : String(1);
      origem          : String(3);
      zmkalverid      : String(4);
      zmkalstlal      : String(2);
      zmkalstlan      : String(1);
      zmkalalnal      : String(2);
      mkal_de         : Date;
      mkal_ate        : Date;
      zplkoverwe      : String(3);
      zplkostatu      : String(10);
      zsosrec         : String(3);
      zeinainfnr      : String(10);
      zinfotx         : String(20);
      zeineverid      : String(4);
      zeordlifnr      : String(10);
      zeordfebel      : String(1);
      loekz           : String(1);
      lof             : String(3);
      lof_de          : String(8);
      lof_ate         : String(8);
      outra_lof       : String(3);
      esokz           : String(1);
      planejador      : String(3);
      comprador       : String(3);
      status          : String(2);
      tipo_mat        : String(4);
      zpesosproducao  : String(10);
      tratio          : String(10);
      zeordautet      : String(1);
}

aspect mandt {
  key mandt : String(3);
}

type Material : String(18);
