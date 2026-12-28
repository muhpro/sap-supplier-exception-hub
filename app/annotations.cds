using { ExceptionService } from '../srv/exception-service';

annotate ExceptionService.Exceptions with {
  sourceId      @title: 'Message ID';
  purchaseOrder @title: 'Purchase Order';
  type          @title: 'Problem';
  poAmount      @title: 'Order Amount'    @Measures.ISOCurrency: currency;
  invoiceAmount @title: 'Invoice Amount'  @Measures.ISOCurrency: currency;
  variancePct   @title: 'Difference %';
  currency      @title: 'Currency';
  status        @title: 'Status';
  comment       @title: 'Comment';
  supplier      @title: 'Supplier' @Common: { Text: supplier.name, TextArrangement: #TextOnly };
};

annotate ExceptionService.Exceptions with @(
  Capabilities.DeleteRestrictions.Deletable: false,
  UI.HeaderInfo: {
    TypeName      : 'Supplier Exception',
    TypeNamePlural: 'Supplier Exceptions',
    Title         : { Value: purchaseOrder },
    Description   : { Value: supplier.name }
  },
  UI.SelectionFields: [ status, purchaseOrder ],
  UI.LineItem: [
    { Value: purchaseOrder, ![@UI.Importance]: #High },
    { Value: supplier_ID,   ![@UI.Importance]: #High },
    { Value: poAmount,      ![@UI.Importance]: #High },
    { Value: invoiceAmount, ![@UI.Importance]: #High },
    { Value: variancePct,   ![@UI.Importance]: #High },
    { Value: status,        ![@UI.Importance]: #High },
    { $Type: 'UI.DataFieldForAction', Action: 'ExceptionService.approve', Label: 'Approve' },
    { $Type: 'UI.DataFieldForAction', Action: 'ExceptionService.decline', Label: 'Decline' }
  ],
  UI.Identification: [
    { $Type: 'UI.DataFieldForAction', Action: 'ExceptionService.approve', Label: 'Approve' },
    { $Type: 'UI.DataFieldForAction', Action: 'ExceptionService.decline', Label: 'Decline' }
  ],
  UI.Facets: [
    { $Type: 'UI.ReferenceFacet', Label: 'Details', Target: '@UI.FieldGroup#Details' }
  ],
  UI.FieldGroup #Details: { Data: [
    { Value: supplier_ID },
    { Value: type },
    { Value: poAmount },
    { Value: invoiceAmount },
    { Value: variancePct },
    { Value: status },
    { Value: comment },
    { Value: createdAt },
    { Value: modifiedBy }
  ]}
);

annotate ExceptionService.Exceptions actions {
  approve @(
    Core.OperationAvailable: { $edmJson: { $Eq: [ { $Path: 'in/status' }, 'OPEN' ] } },
    Common.SideEffects.TargetProperties: [ 'in/status', 'in/comment', 'in/modifiedBy' ]
  );
  decline @(
    Core.OperationAvailable: { $edmJson: { $Eq: [ { $Path: 'in/status' }, 'OPEN' ] } },
    Common.SideEffects.TargetProperties: [ 'in/status', 'in/comment', 'in/modifiedBy' ]
  );
};