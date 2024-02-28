/* checksum : cc86a127b71fde205524f550c28ef438 */
@cds.external : true
@m.IsDefaultEntityContainer : 'true'
@sap.supported.formats : 'atom json xlsx'
service ZGWCA_IBPINTEGRATIONS_SRV {};

@cds.external : true
@cds.persistence.skip : true
@sap.creatable : 'false'
@sap.updatable : 'false'
@sap.deletable : 'false'
@sap.pageable : 'false'
@sap.content.version : '1'
entity ZGWCA_IBPINTEGRATIONS_SRV.CalculoDataFabricaSet {
  @sap.unicode : 'false'
  @sap.label : 'Calend.fábrica'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  key Idfabrica : String(2) not null;
  @odata.Type : 'Edm.DateTime'
  @odata.Precision : 7
  @sap.unicode : 'false'
  @sap.label : 'Data'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Datacompra : Timestamp not null;
  @sap.unicode : 'false'
  @sap.label : 'Código de um caractere'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Idheader : String(1) not null;
  @sap.unicode : 'false'
  @sap.label : 'Prz.entrg.prev.'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Prazodias : Decimal(3, 0) not null;
  @odata.Type : 'Edm.DateTime'
  @odata.Precision : 7
  @sap.unicode : 'false'
  @sap.label : 'Data'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Datafinal : Timestamp not null;
};

@cds.external : true
@cds.persistence.skip : true
@sap.creatable : 'false'
@sap.updatable : 'false'
@sap.deletable : 'false'
@sap.pageable : 'false'
@sap.content.version : '1'
entity ZGWCA_IBPINTEGRATIONS_SRV.CalculoDataFatorSet {
  @odata.Type : 'Edm.DateTime'
  @odata.Precision : 7
  @sap.unicode : 'false'
  @sap.label : 'Vál.desde'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  key Datainicial : Timestamp not null;
  @sap.unicode : 'false'
  @sap.label : 'Código de um caractere'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Idfabrica : String(1) not null;
  @sap.unicode : 'false'
  @sap.label : 'Wait.Per. Days'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Diasfator : String(2) not null;
  @odata.Type : 'Edm.DateTime'
  @odata.Precision : 7
  @sap.unicode : 'false'
  @sap.label : 'Vál.desde'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  Datafim : Timestamp not null;
};

@cds.external : true
@cds.persistence.skip : true
@sap.creatable : 'false'
@sap.updatable : 'false'
@sap.deletable : 'false'
@sap.pageable : 'false'
@sap.content.version : '1'
entity ZGWCA_IBPINTEGRATIONS_SRV.HeaderDataFabricaSet {
  @sap.unicode : 'false'
  @sap.label : 'Código de um caractere'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  key Idheader : String(1) not null;
  @cds.ambiguous : 'missing on condition?'
  items : Association to many ZGWCA_IBPINTEGRATIONS_SRV.CalculoDataFabricaSet on items.Idheader = Idheader;
};

@cds.external : true
@cds.persistence.skip : true
@sap.creatable : 'false'
@sap.updatable : 'false'
@sap.deletable : 'false'
@sap.pageable : 'false'
@sap.content.version : '1'
entity ZGWCA_IBPINTEGRATIONS_SRV.HeaderDataFatorSet {
  @sap.unicode : 'false'
  @sap.label : 'Código de um caractere'
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.sortable : 'false'
  @sap.filterable : 'false'
  key Idfabrica : String(1) not null;
  @cds.ambiguous : 'missing on condition?'
  items : Association to many ZGWCA_IBPINTEGRATIONS_SRV.CalculoDataFatorSet on items.Idfabrica = Idfabrica;
};

