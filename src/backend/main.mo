import Array "mo:core/Array";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Migration "migration";
import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";

// Use migration module for data transformation on upgrades
(with migration = Migration.run)
actor {
  public type UserType = {
    #admin;
    #teacher;
  };

  public type UserProfile = {
    displayName : Text;
    userType : UserType;
  };

  public type Section = Text;

  public type SchoolClass = {
    className : Text;
    sections : Set.Set<Section>;
  };

  public type ClassView = {
    className : Text;
    sections : [Section];
  };

  public type Student = {
    studentName : Text;
    rollNumber : Nat;
    className : Text;
    section : Section;
    parentMobile : Text;
  };

  public type StudentView = Student;

  public type AttendanceRecord = {
    date : Time.Time;
    className : Text;
    section : Section;
    studentRollNumber : Nat;
    present : Bool;
  };

  module SchoolClass {
    public func toClassView(classInstance : SchoolClass) : ClassView {
      {
        className = classInstance.className;
        sections = classInstance.sections.toArray();
      };
    };
  };

  module Student {
    public func compareByClassAndSection(a : Student, b : Student) : Order.Order {
      if (a.className < b.className) {
        #less;
      } else if (a.className > b.className) {
        #greater;
      } else {
        if (a.section < b.section) {
          #less;
        } else if (a.section > b.section) {
          #greater;
        } else {
          if (a.rollNumber < b.rollNumber) {
            #less;
          } else if (a.rollNumber > b.rollNumber) {
            #greater;
          } else {
            #equal;
          };
        };
      };
    };

    public func toStudentView(student : Student) : StudentView {
      student;
    };
  };

  module AttendanceRecord {
    public func compareByDateAndStudent(a : AttendanceRecord, b : AttendanceRecord) : Order.Order {
      if (a.date < b.date) {
        #less;
      } else if (a.date > b.date) {
        #greater;
      } else {
        if (a.className < b.className) {
          #less;
        } else if (a.className > b.className) {
          #greater;
        } else {
          if (a.studentRollNumber < b.studentRollNumber) {
            #less;
          } else if (a.studentRollNumber > b.studentRollNumber) {
            #greater;
          } else {
            #equal;
          };
        };
      };
    };
  };

  public type AttendanceKey = {
    date : Time.Time;
    className : Text;
    section : Section;
    studentRollNumber : Nat;
  };

  module AttendanceKey {
    public func compare(a : AttendanceKey, b : AttendanceKey) : Order.Order {
      if (a.date < b.date) {
        #less;
      } else if (a.date > b.date) {
        #greater;
      } else {
        if (a.className < b.className) {
          #less;
        } else if (a.className > b.className) {
          #greater;
        } else if (a.section < b.section) {
          #less;
        } else if (a.section > b.section) {
          #greater;
        } else if (a.studentRollNumber < b.studentRollNumber) {
          #less;
        } else if (a.studentRollNumber > b.studentRollNumber) {
          #greater;
        } else {
          #equal;
        };
      };
    };
  };

  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  let schoolClass = Map.empty<Text, SchoolClass>();
  let students = Map.empty<Nat, Student>();
  let attendanceRecords = Map.empty<AttendanceKey, AttendanceRecord>();
  var nextBulkMessageTemplateId = 1;

  public type WhatsAppBulkMessageTemplate = {
    id : Nat;
    name : Text;
    owner : Principal;
    commonMessage : Text;
    studentMessageTemplate : Text; // e.g. "Student {studentName} from class {className} is absent"
  };

  let messageTemplates = Map.empty<Nat, WhatsAppBulkMessageTemplate>();

  public shared ({ caller }) func createBulkMessageTemplate(
    name : Text,
    commonMessage : Text,
    studentMessageTemplate : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create templates");
    };
    let id = nextBulkMessageTemplateId;
    let template = {
      id;
      name;
      owner = caller;
      commonMessage;
      studentMessageTemplate;
    };
    messageTemplates.add(id, template);
    nextBulkMessageTemplateId += 1;
    id;
  };

  public shared ({ caller }) func updateBulkMessageTemplate(
    id : Nat,
    name : Text,
    commonMessage : Text,
    studentMessageTemplate : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update templates");
    };
    switch (messageTemplates.get(id)) {
      case (?existingTemplate) {
        if (existingTemplate.owner != caller) {
          Runtime.trap("Unauthorized: Only the owner can update this template");
        };
        let updatedTemplate = {
          existingTemplate with
          name;
          commonMessage;
          studentMessageTemplate;
        };
        messageTemplates.add(id, updatedTemplate);
      };
      case (null) {
        Runtime.trap("Template not found");
      };
    };
  };

  public shared ({ caller }) func deleteBulkMessageTemplate(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete templates");
    };
    switch (messageTemplates.get(id)) {
      case (?existingTemplate) {
        if (existingTemplate.owner != caller) {
          Runtime.trap("Unauthorized: Only the owner can delete this template");
        };
        messageTemplates.remove(id);
      };
      case (null) {
        Runtime.trap("Template not found");
      };
    };
  };

  public query ({ caller }) func listBulkMessageTemplates() : async [WhatsAppBulkMessageTemplate] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list templates");
    };
    messageTemplates.values().toArray().filter(
      func(template) {
        template.owner == caller
      }
    );
  };

  public query ({ caller }) func getBulkMessageTemplate(id : Nat) : async ?WhatsAppBulkMessageTemplate {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view templates");
    };
    switch (messageTemplates.get(id)) {
      case (?template) {
        if (template.owner != caller) {
          Runtime.trap("Unauthorized: Can only view your own templates");
        };
        ?template;
      };
      case (null) {
        null;
      };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addOrUpdateClass(className : Text, sections : [Section]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can modify schoolClasses");
    };

    let sectionsSet = Set.fromArray(sections);
    let newClass = { className; sections = sectionsSet };
    schoolClass.add(className, newClass);
  };

  public query ({ caller }) func listClasses() : async [ClassView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view schoolClasses");
    };

    schoolClass.values().toArray().map(
      func(sc) {
        SchoolClass.toClassView(sc);
      }
    );
  };

  public shared ({ caller }) func addOrUpdateStudent(student : Student) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can modify student records");
    };
    students.add(student.rollNumber, student);
  };

  public query ({ caller }) func listStudents() : async [StudentView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students.values().toArray().sort(Student.compareByClassAndSection).map(func(student) { Student.toStudentView(student) });
  };

  public query ({ caller }) func searchStudentsByClassAndSection(className : Text, section : Section) : async [StudentView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search for students");
    };

    students.values().toArray().filter(
      func(student) {
        student.className == className and student.section == section
      }
    ).map(func(student) { Student.toStudentView(student) });
  };

  public shared ({ caller }) func markAttendance(
    date : Time.Time,
    className : Text,
    section : Section,
    studentRollNumber : Nat,
    present : Bool,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark attendance");
    };

    let key = {
      date;
      className;
      section;
      studentRollNumber;
    };

    let record = {
      date;
      className;
      section;
      studentRollNumber;
      present;
    };

    attendanceRecords.add(key, record);
  };

  public query ({ caller }) func getAttendanceByDateAndClass(
    date : Time.Time,
    className : Text,
    section : Section,
  ) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance");
    };

    attendanceRecords.values().toArray().filter(
      func(record) {
        record.date == date and record.className == className and record.section == section
      }
    ).sort(AttendanceRecord.compareByDateAndStudent);
  };

  public query ({ caller }) func getAllStudents() : async [StudentView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students.values().toArray().map(func(student) { Student.toStudentView(student) });
  };
};
