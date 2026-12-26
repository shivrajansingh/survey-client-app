// Type declarations for the jquery-confirm plugin (no official types bundled).
interface JQueryConfirmStatic {
  alert(options: any, callback?: (...args: any[]) => void): any;
  confirm(options: any): any;
  dialog(options: any): any;
}

interface JQueryStatic {
  alert: JQueryConfirmStatic['alert'];
  confirm: JQueryConfirmStatic['confirm'];
  dialog: JQueryConfirmStatic['dialog'];
}
