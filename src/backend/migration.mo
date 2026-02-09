import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";

module {
  type UserType = {
    #admin;
    #teacher;
  };

  type UserProfile = {
    displayName : Text;
    userType : UserType;
  };

  type Section = Text;

  type SchoolClass = {
    className : Text;
    sections : Set.Set<Section>;
  };

  type AttendanceKey = {
    date : Time.Time;
    className : Text;
    section : Section;
    studentRollNumber : Nat;
  };

  type WhatsAppBulkMessageTemplate = {
    id : Nat;
    name : Text;
    owner : Principal;
    commonMessage : Text;
    studentMessageTemplate : Text;
  };

  type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    userProfiles : Map.Map<Principal, UserProfile>;
    schoolClass : Map.Map<Text, SchoolClass>;
    students : Map.Map<Nat, {
      studentName : Text;
      rollNumber : Nat;
      className : Text;
      section : Section;
      parentMobile : Text;
    }>;
    attendanceRecords : Map.Map<
      AttendanceKey,
      {
        date : Time.Time;
        className : Text;
        section : Section;
        studentRollNumber : Nat;
        present : Bool;
      }
    >;
  };

  type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    userProfiles : Map.Map<Principal, UserProfile>;
    schoolClass : Map.Map<Text, SchoolClass>;
    students : Map.Map<Nat, {
      studentName : Text;
      rollNumber : Nat;
      className : Text;
      section : Section;
      parentMobile : Text;
    }>;
    attendanceRecords : Map.Map<
      AttendanceKey,
      {
        date : Time.Time;
        className : Text;
        section : Section;
        studentRollNumber : Nat;
        present : Bool;
      }
    >;
    messageTemplates : Map.Map<Nat, WhatsAppBulkMessageTemplate>;
    nextBulkMessageTemplateId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      messageTemplates = Map.empty<Nat, WhatsAppBulkMessageTemplate>();
      nextBulkMessageTemplateId = 1;
    };
  };
};
