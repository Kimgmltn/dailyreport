import type { JwtPayload } from './jwt';

export interface ReportOwnerInfo {
  salespersonId: number;
  team: string;
  managerId: number | null;
}

export interface ReportInfo {
  salespersonId: number;
  status: 'DRAFT' | 'SUBMITTED';
}

type ViewerInfo = JwtPayload & { managerId?: number | null; team?: string };

/**
 * Determines if the viewer has permission to view a report.
 * - ADMIN: always allowed
 * - MANAGER: allowed if the report owner's managerId matches the viewer's salespersonId (direct report)
 * - SALESPERSON: only allowed for own reports
 */
export function canViewReport(viewer: ViewerInfo, reportOwner: ReportOwnerInfo): boolean {
  if (viewer.role === 'ADMIN') return true;

  if (viewer.role === 'MANAGER') {
    return reportOwner.managerId === viewer.salespersonId;
  }

  // SALESPERSON
  return viewer.salespersonId === reportOwner.salespersonId;
}

/**
 * Determines if the editor has permission to edit a report.
 * - DRAFT: allowed only if editor is the report owner
 * - SUBMITTED: allowed only if editor is ADMIN
 */
export function canEditReport(editor: JwtPayload, report: ReportInfo): boolean {
  if (report.status === 'DRAFT') {
    return editor.salespersonId === report.salespersonId;
  }

  // SUBMITTED
  return editor.role === 'ADMIN';
}
