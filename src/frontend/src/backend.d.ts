import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface StudentView {
    studentName: string;
    section: Section;
    rollNumber: bigint;
    parentMobile: string;
    className: string;
}
export interface SectionMapping {
    targetSection: Section;
    sourceSection: Section;
}
export interface ClassView {
    sections: Array<Section>;
    className: string;
}
export interface WhatsAppBulkMessageTemplate {
    id: bigint;
    studentMessageTemplate: string;
    owner: Principal;
    name: string;
    commonMessage: string;
}
export type Section = string;
export interface AttendanceRecord {
    present: boolean;
    date: Time;
    section: Section;
    className: string;
    studentRollNumber: bigint;
}
export interface UserProfile {
    userType: UserType;
    displayName: string;
}
export interface Student {
    studentName: string;
    section: Section;
    rollNumber: bigint;
    parentMobile: string;
    className: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum UserType {
    admin = "admin",
    teacher = "teacher"
}
export interface backendInterface {
    addOrUpdateClass(className: string, sections: Array<Section>): Promise<void>;
    addOrUpdateStudent(student: Student): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBulkMessageTemplate(name: string, commonMessage: string, studentMessageTemplate: string): Promise<bigint>;
    deleteBulkMessageTemplate(id: bigint): Promise<void>;
    deleteStudent(className: string, section: Section, rollNumber: bigint): Promise<void>;
    getAllStudents(): Promise<Array<StudentView>>;
    getAttendanceByDateAndClass(date: Time, className: string, section: Section): Promise<Array<AttendanceRecord>>;
    getBulkMessageTemplate(id: bigint): Promise<WhatsAppBulkMessageTemplate | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listBulkMessageTemplates(): Promise<Array<WhatsAppBulkMessageTemplate>>;
    listClasses(): Promise<Array<ClassView>>;
    listStudents(): Promise<Array<StudentView>>;
    markAttendance(date: Time, className: string, section: Section, studentRollNumber: bigint, present: boolean): Promise<void>;
    promoteStudents(sourceClassName: string, targetClassName: string, sectionMappings: Array<SectionMapping>): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchStudentsByClassAndSection(className: string, section: Section): Promise<Array<StudentView>>;
    updateBulkMessageTemplate(id: bigint, name: string, commonMessage: string, studentMessageTemplate: string): Promise<void>;
}
