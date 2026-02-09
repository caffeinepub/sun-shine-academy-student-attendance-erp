import Array "mo:core/Array";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";


// Use migration module for data transformation on upgrades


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
  let students = Map.empty<Text, Map.Map<Text, Map.Map<Nat, Student>>>();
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

    let classMap = switch (students.get(student.className)) {
      case (?existingClassMap) { existingClassMap };
      case (null) {
        let newClassMap = Map.empty<Text, Map.Map<Nat, Student>>();
        students.add(student.className, newClassMap);
        newClassMap;
      };
    };

    let sectionMap = switch (classMap.get(student.section)) {
      case (?existingSectionMap) { existingSectionMap };
      case (null) {
        let newSectionMap = Map.empty<Nat, Student>();
        classMap.add(student.section, newSectionMap);
        newSectionMap;
      };
    };

    sectionMap.add(student.rollNumber, student);

    // Persist updated maps
    classMap.add(student.section, sectionMap);
    students.add(student.className, classMap);
  };

  public shared ({ caller }) func deleteStudent(
    className : Text,
    section : Section,
    rollNumber : Nat,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete student records");
    };

    // Remove student from students map
    switch (students.get(className)) {
      case (?classMap) {
        switch (classMap.get(section)) {
          case (?sectionMap) {
            sectionMap.remove(rollNumber);
            classMap.add(section, sectionMap);
            students.add(className, classMap);
          };
          case (null) {
            // Student not found, nothing to do
          };
        };
      };
      case (null) {
        // Class not found, nothing to do
      };
    };

    // Remove all attendance records for this student
    let keysToRemove = attendanceRecords.keys().toArray().filter(
      func(key : AttendanceKey) : Bool {
        key.className == className and key.section == section and key.studentRollNumber == rollNumber
      }
    );

    keysToRemove.forEach(
      func(key) {
        attendanceRecords.remove(key);
      }
    );
  };

  public query ({ caller }) func listStudents() : async [StudentView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view students");
    };
    students.values().toArray().map(
      func(classMap) {
        classMap.values().toArray().map(
          func(sectionMap) {
            sectionMap.values().toArray();
          }
        ).flatten();
      }
    ).flatten().sort(Student.compareByClassAndSection).map(func(student) { Student.toStudentView(student) });
  };

  public query ({ caller }) func searchStudentsByClassAndSection(className : Text, section : Section) : async [StudentView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search for students");
    };

    let foundClassMap = students.get(className);
    switch (foundClassMap) {
      case (?classMap) {
        let foundSectionMap = classMap.get(section);
        switch (foundSectionMap) {
          case (?sectionMap) {
            sectionMap.values().toArray().map(func(student) { student : StudentView });
          };
          case (null) {
            [];
          };
        };
      };
      case (null) {
        [];
      };
    };
  };

  public type SectionMapping = {
    sourceSection : Section;
    targetSection : Section;
  };

  public shared ({ caller }) func promoteStudents(
    sourceClassName : Text,
    targetClassName : Text,
    sectionMappings : [SectionMapping],
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can promote students");
    };

    // Get source class map
    switch (students.get(sourceClassName)) {
      case (?sourceClassMap) {
        // Process each section mapping
        sectionMappings.forEach(
          func(mapping : SectionMapping) {
            switch (sourceClassMap.get(mapping.sourceSection)) {
              case (?sourceSectionMap) {
                // Get or create target class map
                let targetClassMap = switch (students.get(targetClassName)) {
                  case (?existingTargetClassMap) { existingTargetClassMap };
                  case (null) {
                    let newTargetClassMap = Map.empty<Text, Map.Map<Nat, Student>>();
                    students.add(targetClassName, newTargetClassMap);
                    newTargetClassMap;
                  };
                };

                // Get or create target section map
                let targetSectionMap = switch (targetClassMap.get(mapping.targetSection)) {
                  case (?existingTargetSectionMap) { existingTargetSectionMap };
                  case (null) {
                    let newTargetSectionMap = Map.empty<Nat, Student>();
                    targetClassMap.add(mapping.targetSection, newTargetSectionMap);
                    newTargetSectionMap;
                  };
                };

                // Promote each student
                sourceSectionMap.values().forEach(
                  func(student : Student) {
                    let promotedStudent = {
                      student with
                      className = targetClassName;
                      section = mapping.targetSection;
                    };
                    targetSectionMap.add(student.rollNumber, promotedStudent);
                  }
                );

                // Persist target maps
                targetClassMap.add(mapping.targetSection, targetSectionMap);
                students.add(targetClassName, targetClassMap);

                // Clear source section
                sourceSectionMap.clear();
                sourceClassMap.add(mapping.sourceSection, sourceSectionMap);
              };
              case (null) {
                // Source section not found, skip
              };
            };
          }
        );

        // Persist source class map
        students.add(sourceClassName, sourceClassMap);
      };
      case (null) {
        Runtime.trap("Source class not found");
      };
    };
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
    students.values().toArray().map(
      func(classMap) {
        classMap.values().toArray().map(
          func(sectionMap) {
            sectionMap.values().toArray();
          }
        ).flatten();
      }
    ).flatten().map(func(student) { student : StudentView });
  };
};
