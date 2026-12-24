'use server'

import { assertLabUser } from '@/lib/lab/require-user'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Project } from '@/lib/types'
import { logAuditEvent } from '@/lib/audit'
import { createDownloadUrl, listClientFiles, removeClientFile } from '@/lib/lab/client-files'

export async function getProjects() {
    await assertLabUser()
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching projects:', error)
        return []
    }
    return data
}

export async function createProject(data: Pick<Project, 'name' | 'client'>) {
    await assertLabUser()
    const supabase = await createClient()

    const now = new Date().toISOString()
    const newProject = {
        id: Math.random().toString(36).substring(2, 12),
        name: data.name,
        client: data.client,
        status: 'Briefing',
        progress: 10,
        updates: [{ date: now, status: 'Briefing', progress: 10, note: 'Projekt utworzony' }],
    }

    const { data: inserted, error } = await supabase
        .from('projects')
        .insert([newProject])
        .select()
        .single()

    if (error) {
        console.error('Supabase insert error:', error.message)
        throw new Error(`Blad: ${error.message}`)
    }

    await logAuditEvent('project_create', { name: data.name, client: data.client })
    revalidatePath('/lab/projects')
    return inserted
}

export async function updateProjectStatus(id: string, status: string, progress: number, note?: string) {
    await assertLabUser()
    const supabase = await createClient()

    // Fetch current updates array
    const { data: current } = await supabase
        .from('projects')
        .select('updates')
        .eq('id', id)
        .single()

    const updates = Array.isArray(current?.updates) ? current.updates : []
    updates.push({
        date: new Date().toISOString(),
        status,
        progress,
        note: note || undefined,
    })

    const { error } = await supabase
        .from('projects')
        .update({ status, progress, updates })
        .eq('id', id)

    if (error) {
        console.error('Error updating project:', error)
        throw new Error('Nie udalo sie zaktualizowac statusu')
    }

    await logAuditEvent('project_update', { id, status, progress })
    revalidatePath('/lab/projects')
    revalidatePath(`/c/${id}`)
}

export async function deleteProject(id: string) {
    await assertLabUser()
    const supabase = await createClient()
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)

    if (error) {
        console.error('Error deleting project:', error)
        throw new Error('Nie udalo sie usunac projektu')
    }

    await logAuditEvent('project_delete', { id })
    revalidatePath('/lab/projects')
    return true
}

// ─── Pliki od klientów (prywatny bucket, linki do pobrania ważne 1 h) ─────────

export type ProjectFile = { path: string; name: string; size: number; createdAt: string; url: string | null }

export async function getProjectFiles(projectIds: string[]): Promise<Record<string, ProjectFile[]>> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return {}
    const out: Record<string, ProjectFile[]> = {}
    for (const id of projectIds.slice(0, 50)) {
        const files = await listClientFiles(id)
        out[id] = await Promise.all(files.map(async (f) => ({ ...f, url: await createDownloadUrl(f.path) })))
    }
    return out
}

export async function deleteProjectFile(path: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false
    const ok = await removeClientFile(path)
    if (ok) await logAuditEvent('project_file_delete', { path })
    return ok
}
