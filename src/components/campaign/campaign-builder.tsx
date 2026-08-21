'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState } from '@/components/ui/empty-state';
import { LevelUpModal } from '@/components/game/level-up-modal';
import { createCheckpoint, updateCheckpoint, deleteCheckpoint, reorderCheckpoint } from '@/lib/actions/checkpoints';
import { createQuest, updateQuest, deleteQuest, reorderQuest } from '@/lib/actions/quests';
import { createMission, updateMission, deleteMission, completeMission, uncompleteMission, reorderMission } from '@/lib/actions/missions';
import { updateObjectiveValue } from '@/lib/actions/objectives';
import { calculateObjectiveProgress } from '@/lib/game/progress';
import type { ObjectiveDetail, CheckpointWithQuests, QuestWithMissions, Mission } from '@/types/database';
import type { Difficulty } from '@/types/game';
import { DIFFICULTY_INFO } from '@/types/game';
import {
  ChevronDown, ChevronRight, Plus, Pencil, Trash2, CheckCircle2, Circle,
  ArrowUp, ArrowDown, Flag, Scroll, Swords, Target, MoreHorizontal
} from 'lucide-react';

interface CampaignBuilderProps {
  objective: ObjectiveDetail;
}

export function CampaignBuilder({ objective: initialObjective }: CampaignBuilderProps) {
  const router = useRouter();
  const [objective, setObjective] = useState(initialObjective);
  const [expandedCheckpoints, setExpandedCheckpoints] = useState<Set<string>>(
    new Set(initialObjective.checkpoints.map(c => c.id))
  );
  const [expandedQuests, setExpandedQuests] = useState<Set<string>>(
    new Set(initialObjective.checkpoints.flatMap(c => c.quests.map(q => q.id)))
  );

  // Dialog states
  const [checkpointDialog, setCheckpointDialog] = useState<{ open: boolean; editing?: CheckpointWithQuests }>({ open: false });
  const [questDialog, setQuestDialog] = useState<{ open: boolean; checkpointId?: string; editing?: QuestWithMissions }>({ open: false });
  const [missionDialog, setMissionDialog] = useState<{ open: boolean; questId?: string; editing?: Mission }>({ open: false });
  const [levelUpModal, setLevelUpModal] = useState<{ open: boolean; level: number }>({ open: false, level: 1 });

  // Form states
  const [dialogTitle, setDialogTitle] = useState('');
  const [dialogDesc, setDialogDesc] = useState('');
  const [dialogDifficulty, setDialogDifficulty] = useState<Difficulty>('MEDIUM');
  const [dialogDueDate, setDialogDueDate] = useState('');
  const [dialogLoading, setDialogLoading] = useState(false);

  // Value update for non-CUSTOM objectives
  const [editingValue, setEditingValue] = useState(false);
  const [currentValue, setCurrentValue] = useState(objective.current_value);

  const progress = calculateObjectiveProgress(
    objective,
    objective.completed_missions,
    objective.total_missions
  );

  function refreshData() {
    router.refresh();
  }

  function toggleCheckpoint(id: string) {
    const next = new Set(expandedCheckpoints);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpandedCheckpoints(next);
  }

  function toggleQuest(id: string) {
    const next = new Set(expandedQuests);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpandedQuests(next);
  }

  // ─── Checkpoint Handlers ──────────────────────────────────────────────────

  async function handleSaveCheckpoint() {
    if (!dialogTitle.trim()) return;
    setDialogLoading(true);
    if (checkpointDialog.editing) {
      await updateCheckpoint(checkpointDialog.editing.id, dialogTitle, dialogDesc);
    } else {
      await createCheckpoint(objective.id, dialogTitle, dialogDesc);
    }
    setCheckpointDialog({ open: false });
    setDialogLoading(false);
    refreshData();
  }

  async function handleDeleteCheckpoint(id: string) {
    if (!confirm('Delete this checkpoint and all its quests and missions?')) return;
    await deleteCheckpoint(id);
    refreshData();
  }

  async function handleReorderCheckpoint(id: string, direction: 'up' | 'down') {
    await reorderCheckpoint(id, objective.id, direction);
    refreshData();
  }

  // ─── Quest Handlers ───────────────────────────────────────────────────────

  async function handleSaveQuest() {
    if (!dialogTitle.trim()) return;
    setDialogLoading(true);
    if (questDialog.editing) {
      await updateQuest(questDialog.editing.id, dialogTitle, dialogDesc);
    } else if (questDialog.checkpointId) {
      await createQuest(questDialog.checkpointId, dialogTitle, dialogDesc);
    }
    setQuestDialog({ open: false });
    setDialogLoading(false);
    refreshData();
  }

  async function handleDeleteQuest(id: string) {
    if (!confirm('Delete this quest and all its missions?')) return;
    await deleteQuest(id);
    refreshData();
  }

  async function handleReorderQuest(id: string, checkpointId: string, direction: 'up' | 'down') {
    await reorderQuest(id, checkpointId, direction);
    refreshData();
  }

  // ─── Mission Handlers ─────────────────────────────────────────────────────

  async function handleSaveMission() {
    if (!dialogTitle.trim()) return;
    setDialogLoading(true);
    if (missionDialog.editing) {
      await updateMission(missionDialog.editing.id, dialogTitle, dialogDifficulty, dialogDesc, dialogDueDate);
    } else if (missionDialog.questId) {
      await createMission(missionDialog.questId, dialogTitle, dialogDifficulty, dialogDesc, dialogDueDate);
    }
    setMissionDialog({ open: false });
    setDialogLoading(false);
    refreshData();
  }

  async function handleDeleteMission(id: string) {
    if (!confirm('Delete this mission?')) return;
    await deleteMission(id);
    refreshData();
  }

  async function handleToggleMission(mission: Mission) {
    if (mission.status === 'COMPLETED') {
      const result = await uncompleteMission(mission.id);
      if (result.success) {
        refreshData();
      }
    } else {
      const result = await completeMission(mission.id);
      if (result.success) {
        if (result.leveled_up) {
          setLevelUpModal({ open: true, level: result.new_level });
        }
        refreshData();
      }
    }
  }

  async function handleReorderMission(id: string, questId: string, direction: 'up' | 'down') {
    await reorderMission(id, questId, direction);
    refreshData();
  }

  async function handleUpdateValue() {
    await updateObjectiveValue(objective.id, currentValue);
    setEditingValue(false);
    refreshData();
  }

  // ─── Open dialogs with reset state ────────────────────────────────────────

  function openCheckpointDialog(editing?: CheckpointWithQuests) {
    setDialogTitle(editing?.title || '');
    setDialogDesc(editing?.description || '');
    setCheckpointDialog({ open: true, editing });
  }

  function openQuestDialog(checkpointId: string, editing?: QuestWithMissions) {
    setDialogTitle(editing?.title || '');
    setDialogDesc(editing?.description || '');
    setQuestDialog({ open: true, checkpointId, editing });
  }

  function openMissionDialog(questId: string, editing?: Mission) {
    setDialogTitle(editing?.title || '');
    setDialogDesc(editing?.description || '');
    setDialogDifficulty(editing?.difficulty || 'MEDIUM');
    setDialogDueDate(editing?.due_date || '');
    setMissionDialog({ open: true, questId, editing });
  }

  const difficultyVariant: Record<string, 'easy' | 'medium' | 'hard' | 'extreme'> = {
    EASY: 'easy', MEDIUM: 'medium', HARD: 'hard', EXTREME: 'extreme',
  };

  return (
    <div className="space-y-6">
      {/* Objective Header */}
      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Target className="h-5 w-5 text-amber-500" />
                <Badge variant="secondary">{objective.run_type}</Badge>
                {objective.category && <Badge variant="outline">{objective.category}</Badge>}
              </div>
              <h1 className="text-2xl font-bold text-zinc-100">{objective.title}</h1>
              {objective.description && (
                <p className="text-sm text-zinc-400 mt-1">{objective.description}</p>
              )}
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">{progress.label}</span>
              <span className="font-mono text-amber-400 font-bold">{progress.percentage}%</span>
            </div>
            <Progress value={progress.percentage} className="h-3" />
          </div>

          {/* Value update for non-CUSTOM */}
          {objective.target_type !== 'CUSTOM' && (
            <div className="mt-4 flex items-center gap-3">
              {editingValue ? (
                <>
                  <Input
                    type="number"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(Number(e.target.value))}
                    className="w-32"
                    min={0}
                  />
                  <span className="text-sm text-zinc-500">/ {objective.target_value} {objective.unit}</span>
                  <Button size="sm" onClick={handleUpdateValue}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setEditingValue(false); setCurrentValue(objective.current_value); }}>Cancel</Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setEditingValue(true)}>
                  Update Progress ({objective.current_value} {objective.unit})
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Checkpoint Button */}
      <div className="flex justify-end">
        <Button variant="outline" className="gap-2" onClick={() => openCheckpointDialog()}>
          <Plus className="h-4 w-4" />
          ADD CHECKPOINT
        </Button>
      </div>

      {/* Checkpoints */}
      {objective.checkpoints.length === 0 ? (
        <Card className="border-zinc-800 bg-zinc-950/50">
          <CardContent className="p-0">
            <EmptyState
              icon={<Flag className="h-10 w-10" />}
              title="No Checkpoints Yet"
              description="Break your objective into major milestones."
              action={{ label: 'ADD CHECKPOINT', onClick: () => openCheckpointDialog() }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {objective.checkpoints.map((checkpoint, cpIdx) => {
            const isExpanded = expandedCheckpoints.has(checkpoint.id);
            return (
              <Card key={checkpoint.id} className="border-zinc-800 bg-zinc-950/50 overflow-hidden">
                {/* Checkpoint Header */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-zinc-900/50 transition-colors"
                  onClick={() => toggleCheckpoint(checkpoint.id)}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-zinc-500 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" />
                  )}
                  <Flag className="h-4 w-4 text-amber-500 shrink-0" />
                  <span className="font-semibold text-zinc-100 flex-1 truncate">{checkpoint.title}</span>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {cpIdx > 0 && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReorderCheckpoint(checkpoint.id, 'up')}>
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                    )}
                    {cpIdx < objective.checkpoints.length - 1 && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReorderCheckpoint(checkpoint.id, 'down')}>
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openCheckpointDialog(checkpoint)}>
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-300" onClick={() => handleDeleteCheckpoint(checkpoint.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Quests */}
                {isExpanded && (
                  <div className="border-t border-zinc-800/50">
                    {checkpoint.quests.length === 0 ? (
                      <div className="px-4 py-6 text-center">
                        <p className="text-sm text-zinc-500 mb-1">No quests yet</p>
                        <p className="text-xs text-zinc-600 mb-3">Define what it takes to reach this checkpoint.</p>
                        <Button size="sm" variant="outline" onClick={() => openQuestDialog(checkpoint.id)}>
                          <Plus className="h-3 w-3 mr-1" /> ADD QUEST
                        </Button>
                      </div>
                    ) : (
                      <div className="pl-6">
                        {checkpoint.quests.map((quest, qIdx) => {
                          const isQuestExpanded = expandedQuests.has(quest.id);
                          return (
                            <div key={quest.id} className="border-l-2 border-zinc-800 ml-2">
                              {/* Quest Header */}
                              <div
                                className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-zinc-900/30 transition-colors"
                                onClick={() => toggleQuest(quest.id)}
                              >
                                {isQuestExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                                )}
                                <Scroll className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                                <span className="text-sm font-medium text-zinc-200 flex-1 truncate">{quest.title}</span>

                                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                  {qIdx > 0 && (
                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleReorderQuest(quest.id, checkpoint.id, 'up')}>
                                      <ArrowUp className="h-2.5 w-2.5" />
                                    </Button>
                                  )}
                                  {qIdx < checkpoint.quests.length - 1 && (
                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleReorderQuest(quest.id, checkpoint.id, 'down')}>
                                      <ArrowDown className="h-2.5 w-2.5" />
                                    </Button>
                                  )}
                                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openQuestDialog(checkpoint.id, quest)}>
                                    <Pencil className="h-2.5 w-2.5" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-300" onClick={() => handleDeleteQuest(quest.id)}>
                                    <Trash2 className="h-2.5 w-2.5" />
                                  </Button>
                                </div>
                              </div>

                              {/* Missions */}
                              {isQuestExpanded && (
                                <div className="ml-6 pb-2">
                                  {quest.missions.length === 0 ? (
                                    <div className="px-4 py-4 text-center">
                                      <p className="text-xs text-zinc-600 mb-2">No missions yet. Break the quest into actions.</p>
                                      <Button size="sm" variant="outline" onClick={() => openMissionDialog(quest.id)}>
                                        <Plus className="h-3 w-3 mr-1" /> ADD MISSION
                                      </Button>
                                    </div>
                                  ) : (
                                    <>
                                      {quest.missions.map((mission, mIdx) => (
                                        <div
                                          key={mission.id}
                                          className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-zinc-900/30 transition-colors group"
                                        >
                                          <button
                                            onClick={() => handleToggleMission(mission)}
                                            className="shrink-0 cursor-pointer"
                                          >
                                            {mission.status === 'COMPLETED' ? (
                                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                            ) : (
                                              <Circle className="h-4 w-4 text-zinc-600 hover:text-zinc-400 transition-colors" />
                                            )}
                                          </button>

                                          <span className={`text-sm flex-1 min-w-0 truncate ${
                                            mission.status === 'COMPLETED' ? 'text-zinc-500 line-through' : 'text-zinc-300'
                                          }`}>
                                            {mission.title}
                                          </span>

                                          <Badge variant={difficultyVariant[mission.difficulty]} className="shrink-0 text-[10px]">
                                            {mission.difficulty}
                                          </Badge>

                                          {mission.xp_awarded && (
                                            <span className="text-xs font-mono text-amber-500/70">+{mission.xp_awarded}XP</span>
                                          )}

                                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {mIdx > 0 && (
                                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleReorderMission(mission.id, quest.id, 'up')}>
                                                <ArrowUp className="h-2.5 w-2.5" />
                                              </Button>
                                            )}
                                            {mIdx < quest.missions.length - 1 && (
                                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleReorderMission(mission.id, quest.id, 'down')}>
                                                <ArrowDown className="h-2.5 w-2.5" />
                                              </Button>
                                            )}
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openMissionDialog(quest.id, mission)}>
                                              <Pencil className="h-2.5 w-2.5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-300" onClick={() => handleDeleteMission(mission.id)}>
                                              <Trash2 className="h-2.5 w-2.5" />
                                            </Button>
                                          </div>
                                        </div>
                                      ))}
                                      <div className="px-4 pt-1">
                                        <Button size="sm" variant="ghost" className="text-xs text-zinc-500 h-7" onClick={() => openMissionDialog(quest.id)}>
                                          <Plus className="h-3 w-3 mr-1" /> Add Mission
                                        </Button>
                                      </div>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        <div className="px-4 py-2 ml-2">
                          <Button size="sm" variant="ghost" className="text-xs text-zinc-500 h-7" onClick={() => openQuestDialog(checkpoint.id)}>
                            <Plus className="h-3 w-3 mr-1" /> Add Quest
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* ─── Checkpoint Dialog ───────────────────────────────────────────── */}
      <Dialog open={checkpointDialog.open} onOpenChange={(v) => !v && setCheckpointDialog({ open: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{checkpointDialog.editing ? 'Edit Checkpoint' : 'Add Checkpoint'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={dialogTitle} onChange={(e) => setDialogTitle(e.target.value)} placeholder="e.g., JavaScript Fundamentals" autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={dialogDesc} onChange={(e) => setDialogDesc(e.target.value)} placeholder="Optional description..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckpointDialog({ open: false })}>Cancel</Button>
            <Button onClick={handleSaveCheckpoint} disabled={!dialogTitle.trim() || dialogLoading}>
              {dialogLoading ? 'Saving...' : checkpointDialog.editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Quest Dialog ────────────────────────────────────────────────── */}
      <Dialog open={questDialog.open} onOpenChange={(v) => !v && setQuestDialog({ open: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{questDialog.editing ? 'Edit Quest' : 'Add Quest'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={dialogTitle} onChange={(e) => setDialogTitle(e.target.value)} placeholder="e.g., Master Arrays" autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={dialogDesc} onChange={(e) => setDialogDesc(e.target.value)} placeholder="Optional description..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuestDialog({ open: false })}>Cancel</Button>
            <Button onClick={handleSaveQuest} disabled={!dialogTitle.trim() || dialogLoading}>
              {dialogLoading ? 'Saving...' : questDialog.editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Mission Dialog ──────────────────────────────────────────────── */}
      <Dialog open={missionDialog.open} onOpenChange={(v) => !v && setMissionDialog({ open: false })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{missionDialog.editing ? 'Edit Mission' : 'Add Mission'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={dialogTitle} onChange={(e) => setDialogTitle(e.target.value)} placeholder="e.g., Solve 10 Array Problems" autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={dialogDesc} onChange={(e) => setDialogDesc(e.target.value)} placeholder="Optional description..." rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select value={dialogDifficulty} onValueChange={(v) => setDialogDifficulty(v as Difficulty)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(DIFFICULTY_INFO).map(([key, info]) => (
                      <SelectItem key={key} value={key}>
                        <span className={info.color}>{info.label}</span>
                        <span className="text-zinc-500 ml-2 text-xs">{info.xp} XP</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={dialogDueDate} onChange={(e) => setDialogDueDate(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMissionDialog({ open: false })}>Cancel</Button>
            <Button onClick={handleSaveMission} disabled={!dialogTitle.trim() || dialogLoading}>
              {dialogLoading ? 'Saving...' : missionDialog.editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Level Up Modal */}
      <LevelUpModal
        open={levelUpModal.open}
        onClose={() => setLevelUpModal({ open: false, level: 1 })}
        newLevel={levelUpModal.level}
      />
    </div>
  );
}
