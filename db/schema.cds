namespace hub;
using { cuid, managed } from '@sap/cds/common';

type ExceptionType : String enum { PRICE_VARIANCE; QTY_VARIANCE; LATE_DELIVERY };
type Status        : String enum { OPEN; IN_APPROVAL; APPROVED; REJECTED };

entity Suppliers {
  key ID   : String(10);
      name : String(80);
      risk : String(10);
}

entity Exceptions : cuid, managed {
  sourceId      : String(60) not null;
  purchaseOrder : String(10) not null;
  supplier      : Association to Suppliers;
  type          : ExceptionType;
  poAmount      : Decimal(15,2);
  invoiceAmount : Decimal(15,2);
  variancePct   : Decimal(7,2);
  currency      : String(3);
  status        : Status default 'OPEN';
  comment       : String(500);
}

annotate Exceptions with @assert.unique: { source: [sourceId] };