import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ClassView, StudentView, Student, AttendanceRecord, Section, WhatsAppBulkMessageTemplate, SectionMapping } from '../backend';
import { toast } from 'sonner';

export function useListClasses() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ClassView[]>({
    queryKey: ['classes'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.listClasses();
      } catch (error) {
        console.error('Failed to fetch classes:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddOrUpdateClass() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ className, sections }: { className: string; sections: Section[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addOrUpdateClass(className, sections);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Class saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save class: ${error.message}`);
    },
  });
}

export function useListStudents() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<StudentView[]>({
    queryKey: ['students'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const students = await actor.listStudents();
        // Defensive: ensure all students have required string properties
        return students.filter((s): s is StudentView => {
          return (
            s &&
            typeof s.studentName === 'string' &&
            typeof s.className === 'string' &&
            typeof s.section === 'string' &&
            typeof s.parentMobile === 'string' &&
            s.rollNumber !== undefined
          );
        });
      } catch (error) {
        console.error('Failed to fetch students:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchStudentsByClassAndSection(className: string, section: Section) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<StudentView[]>({
    queryKey: ['students', 'search', className, section],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const students = await actor.searchStudentsByClassAndSection(className, section);
        return students.filter((s): s is StudentView => {
          return (
            s &&
            typeof s.studentName === 'string' &&
            typeof s.className === 'string' &&
            typeof s.section === 'string' &&
            typeof s.parentMobile === 'string' &&
            s.rollNumber !== undefined
          );
        });
      } catch (error) {
        console.error('Failed to search students:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!className && !!section,
  });
}

export function useAddOrUpdateStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addOrUpdateStudent(student);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to save student: ${error.message}`);
    },
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ className, section, rollNumber }: { className: string; section: Section; rollNumber: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteStudent(className, section, rollNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete student: ${error.message}`);
    },
  });
}

export function usePromoteStudents() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      sourceClassName, 
      targetClassName, 
      sectionMappings 
    }: { 
      sourceClassName: string; 
      targetClassName: string; 
      sectionMappings: SectionMapping[] 
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.promoteStudents(sourceClassName, targetClassName, sectionMappings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to promote students: ${error.message}`);
    },
  });
}

export function useGetAttendanceByDateAndClass(date: bigint, className: string, section: Section) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendance', date.toString(), className, section],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAttendanceByDateAndClass(date, className, section);
    },
    enabled: !!actor && !actorFetching && !!className && !!section,
  });
}

export function useMarkAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      date,
      className,
      section,
      studentRollNumber,
      present,
    }: {
      date: bigint;
      className: string;
      section: Section;
      studentRollNumber: bigint;
      present: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markAttendance(date, className, section, studentRollNumber, present);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['attendance', variables.date.toString(), variables.className, variables.section],
      });
    },
    onError: (error: Error) => {
      toast.error(`Failed to mark attendance: ${error.message}`);
    },
  });
}

// Bulk WhatsApp Template Hooks
export function useListBulkMessageTemplates() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<WhatsAppBulkMessageTemplate[]>({
    queryKey: ['bulkMessageTemplates'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listBulkMessageTemplates();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateBulkMessageTemplate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      commonMessage,
      studentMessageTemplate,
    }: {
      name: string;
      commonMessage: string;
      studentMessageTemplate: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBulkMessageTemplate(name, commonMessage, studentMessageTemplate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bulkMessageTemplates'] });
      toast.success('Template created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create template: ${error.message}`);
    },
  });
}

export function useUpdateBulkMessageTemplate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      name,
      commonMessage,
      studentMessageTemplate,
    }: {
      id: bigint;
      name: string;
      commonMessage: string;
      studentMessageTemplate: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateBulkMessageTemplate(id, name, commonMessage, studentMessageTemplate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bulkMessageTemplates'] });
      toast.success('Template updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update template: ${error.message}`);
    },
  });
}

export function useDeleteBulkMessageTemplate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteBulkMessageTemplate(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bulkMessageTemplates'] });
      toast.success('Template deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete template: ${error.message}`);
    },
  });
}
