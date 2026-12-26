export enum PageStatus {
    None = 'None',
    Loading = 'Loading',
    Loaded = 'Loaded',
    Deleting = 'Deleting',
    Deleted = 'Deleted',
    Submitting = 'Submitting',
    Submitted = 'Submitted',
    Updating = 'Updating',
    Updated = 'Updated',
    Confirmed = 'Confirmed',
    ShowForm = 'ShowForm',
    Rejecting = 'Rejecting',
    Rejected = 'Rejected',
    Repeated = 'Repeated',
    Selecting = 'Selecting',
    Selected = 'Selected',
    Send = 'Send',
    Error = 'Error',
    Success = "Success",
}

export const SIDE_MENU_ITEMS = {
  NONE: 'NONE',
  MORE: 'MORE',
  COUNTRY: 'COUNTRY',
};

export const RequestWorkflow = {
	APPROVE: 'APPROVE',
	DRAFT:"DRAFT",
	REVIEW:"REVIEW",
	REJECT: 'REJECT',
};

export enum AppointmentWorkflow {
    Pending = 'PENDING',
    FreeConsultation = 'FREE_CONSULTATION',
    Approved = 'APPROVE_LEAD',
    Payment = 'PAYMENT',
    Consultation = 'CONSULTATION',
    Completed = 'COMPLETED',
    FURTHER_STATUS = 'FURTHER_STATUS',
}

export enum KycStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
}

export enum CompanyKycStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
}

export enum DisputeStatus {
  PENDING = 'PENDING',
  RESOLVED = 'RESOLVED',
}

export enum DisplayTypes {
    CHECKBOX = 1,
    DROPDOWN = 2,
    TAGS = 3,
    RADIO = 4,
    TEXT_BOX = 5
}

export enum Operands {
    All = 1,
    ANSWERED = 2,
    ANY = 3,
    EXCEPT = 4,
    NOT_ANSWERED = 5
}

export enum VoucherType {
    Gift_Voucher = 'Gift Voucher',
    Prepaid_Wallet = 'Prepaid Wallet Top-up',
    Shopping_Voucher = 'Shopping Voucher'
}

export enum SeoPageTitle {
  Home = 'Home',
  Login = 'Login',
  Signup = 'Signup',
  Listing = 'Listing',
  Duration = 'Duration',
  Billing = 'Billing',
  Purchase = 'Purchase',
  Kyc = 'Kyc',
  User = 'User',
  SubscriptionPayment = 'SubscriptionPayment',
  Dashboard = 'Dashboard',
  Chat = 'Chat',
  ConsultationRoom = 'ConsultationRoom',
  VideoCall = 'VideoCall',
  PasswordReset = 'PasswordReset',
  Blog = 'Blog',
  Faq = 'Faq',
  PartnerWithUs = 'PartnerWithUs',
}

export enum Assets {
  Logo = "/assets/img/logo-white.png",
  CallBackLogo = "/assets/img/logo-black.png",
  Logo2 = "/assets/img/logo-black.png",
}

export enum ProfilesIds {
    About = '11111111-1111-4111-8111-111111111111',
    PersonalFinance = '22222222-2222-4222-8222-222222222222',
    Shopping = '33333333-3333-4333-8333-333333333333',
    Travel = '44444444-4444-4444-8444-444444444444',
    LeisureAndActivity = '55555555-5555-4555-8555-555555555555',
    Media = '66666666-6666-4666-8666-666666666666',
    HouseHold = '77777777-7777-4777-8777-777777777777',
    HealthAndWellness = '88888888-8888-4888-8888-888888888888',
    Professional = '99999999-9999-4999-8999-999999999999',
    Electronics = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    Smokers = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    Auto = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    FoodAndBeverage = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'


}
