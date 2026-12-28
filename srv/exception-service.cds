using { hub } from '../db/schema';

service ExceptionService @(path: '/odata/v4/exceptions', requires: 'authenticated-user') {

  @readonly
  entity Suppliers as projection on hub.Suppliers;

  @restrict: [
    { grant: 'READ',                to: ['Viewer', 'Approver', 'Integration'] },
    { grant: 'CREATE',              to: 'Integration' },
    { grant: ['approve','decline'], to: 'Approver' }
  ]
  entity Exceptions as projection on hub.Exceptions actions {
    action approve(comment : String) returns Exceptions;
    action decline(comment : String) returns Exceptions;
  };

  event ExceptionDecided {
    exceptionId   : UUID;
    purchaseOrder : String;
    decision      : String;
  }
}