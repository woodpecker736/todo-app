import { useState, useEffect, useMemo, useCallback, type FormEvent } from 'react';
import { Plus, Trash2, Pencil, Sparkles, ListTodo, Flag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';

type Priority = 'high' | 'medium' | 'low';

interface ITask {
  id: string;
  content: string;
  completed: boolean;
  priority: Priority;
  createdAt: string;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; badgeVariant: 'destructive' | 'default' | 'secondary' }> = {
  high: { label: '高', color: 'text-red-600', badgeVariant: 'destructive' },
  medium: { label: '中', color: 'text-orange-500', badgeVariant: 'default' },
  low: { label: '低', color: 'text-emerald-600', badgeVariant: 'secondary' },
};

const STORAGE_KEY = '__app_todo_tasks';

function loadTasks(): ITask[] {
  try {
    const raw = scopedStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((t: ITask) => ({
          ...t,
          priority: t.priority || 'medium',
        }));
      }
    }
  } catch {
    // corrupted data, reset
  }
  return [];
}

function saveTasks(tasks: ITask[]): void {
  scopedStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export default function TodoPage() {
  const [tasks, setTasks] = useState<ITask[]>(() => loadTasks());
  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const { activeCount, completedCount } = useMemo(() => {
    const active = tasks.filter((t) => !t.completed).length;
    const completed = tasks.filter((t) => t.completed).length;
    return { activeCount: active, completedCount: completed };
  }, [tasks]);

  const handleAdd = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = inputValue.trim();
      if (!trimmed) {
        toast.info('请输入任务内容');
        return;
      }
      const newTask: ITask = {
        id: String(Date.now()),
        content: trimmed,
        completed: false,
        priority,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
      setInputValue('');
      setPriority('medium');
      toast.success('任务已添加');
    },
    [inputValue, priority],
  );

  const handleToggle = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  }, []);

  const handleDelete = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast.success('任务已删除');
  }, []);

  const handleClearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.completed));
    toast.success('已清除所有已完成任务');
  }, []);

  const handleClearAll = useCallback(() => {
    setTasks([]);
    toast.success('已清空全部任务');
  }, []);

  const handleStartEdit = useCallback((task: ITask) => {
    setEditingId(task.id);
    setEditContent(task.content);
    setEditPriority(task.priority);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditContent('');
    setEditPriority('medium');
  }, []);

  const handleSaveEdit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = editContent.trim();
      if (!trimmed) {
        toast.info('任务内容不能为空');
        return;
      }
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? { ...t, content: trimmed, priority: editPriority }
            : t,
        ),
      );
      setEditingId(null);
      setEditContent('');
      setEditPriority('medium');
      toast.success('任务已更新');
    },
    [editContent, editPriority, editingId],
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100/50 via-background to-purple-100/40">
      <main className="max-w-xl mx-auto px-4 py-8 md:py-16 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-2"
        >
          <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-primary/10 mb-2">
            <Sparkles className="size-7 text-primary" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            我的待办清单
          </h1>
          <p className="text-sm text-muted-foreground/70">
            管理你的日常事务
          </p>
          <p className="text-sm text-muted-foreground">
            未完成 <span className="font-semibold text-primary">{activeCount}</span> 个
            <span className="mx-2 text-border">|</span>
            已完成 <span className="font-semibold text-success">{completedCount}</span> 个
          </p>
        </motion.div>

        {/* Input */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleAdd}
          className="flex items-stretch gap-2"
        >
          <Input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="今天要做什么？"
            className="flex-1 h-11 rounded-xl bg-card shadow-sm border-border/60 focus-visible:ring-primary/30"
            maxLength={200}
          />
          <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
            <SelectTrigger className="!h-11 w-[95px] rounded-xl bg-card shadow-sm border-border/60 shrink-0 flex items-center">
              <Flag className="size-3.5 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">🔴 高</SelectItem>
              <SelectItem value="medium">🟠 中</SelectItem>
              <SelectItem value="low">🟢 低</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="submit"
            size="default"
            className="h-11 px-5 rounded-xl shadow-sm shrink-0"
          >
            <Plus className="size-4 mr-1.5" />
            添加任务
          </Button>
        </motion.form>

        {/* Action bar */}
        {tasks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div className="flex gap-2">
              {completedCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearCompleted}
                  className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                >
                  <Trash2 className="size-3.5 mr-1" />
                  清空已完成
                </Button>
              )}
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                >
                  <Trash2 className="size-3.5 mr-1" />
                  全部清空
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>确认清空全部任务？</AlertDialogTitle>
                  <AlertDialogDescription>
                    此操作将删除所有任务（包括未完成和已完成的），且无法撤销。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAll} className="bg-destructive hover:bg-destructive/90">
                    确认清空
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </motion.div>
        )}

        {/* Task List */}
        <AnimatePresence mode="popLayout">
          {tasks.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-dashed border-2 border-border/50 bg-card/40 shadow-none">
                <CardContent className="flex flex-col items-center justify-center py-20 gap-4">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="size-20 rounded-full bg-primary/5 flex items-center justify-center"
                  >
                    <ListTodo className="size-9 text-primary/40" />
                  </motion.div>
                  <div className="text-center space-y-1">
                    <p className="text-muted-foreground text-sm font-medium">
                      ✨ 还没有待办事项
                    </p>
                    <p className="text-muted-foreground/50 text-xs">
                      在上方输入你的第一个任务，开启高效的一天吧～
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              {tasks.map((task, index) => {
                const isEditing = editingId === task.id;
                const pc = PRIORITY_CONFIG[task.priority];

                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -40, scale: 0.95 }}
                    transition={{
                      duration: 0.35,
                      delay: index * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {isEditing ? (
                      <Card className="border-primary/30 bg-card shadow-sm">
                        <CardContent className="p-3">
                          <form onSubmit={handleSaveEdit} className="flex gap-2">
                            <Input
                              type="text"
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="flex-1 h-10 rounded-lg text-sm"
                              maxLength={200}
                              autoFocus
                            />
                            <Select value={editPriority} onValueChange={(v) => setEditPriority(v as Priority)}>
                              <SelectTrigger className="!h-10 w-[90px] rounded-lg shrink-0 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="high">🔴 高</SelectItem>
                                <SelectItem value="medium">🟠 中</SelectItem>
                                <SelectItem value="low">🟢 低</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button type="submit" size="sm" className="h-10 rounded-lg shrink-0 text-xs">
                              保存
                            </Button>
                            <Button type="button" variant="ghost" size="sm" onClick={handleCancelEdit} className="h-10 rounded-lg shrink-0 text-xs">
                              取消
                            </Button>
                          </form>
                        </CardContent>
                      </Card>
                    ) : (
                      <Card className="group border-border/40 bg-card/70 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow duration-200">
                        <CardContent className="flex items-center gap-3 p-4">
                          <Checkbox
                            checked={task.completed}
                            onCheckedChange={() => handleToggle(task.id)}
                            className="size-5 rounded-full data-[state=checked]:bg-primary data-[state=checked]:border-primary shrink-0"
                          />
                          <div className="flex-1 min-w-0 flex items-center gap-2">
                            <span
                              className={`flex-1 min-w-0 text-sm leading-relaxed transition-all duration-200 ${
                                task.completed
                                  ? 'line-through text-muted-foreground/50'
                                  : 'text-foreground'
                              }`}
                            >
                              {task.content}
                            </span>
                            <Badge
                              variant={pc.badgeVariant}
                              className="shrink-0 text-[10px] px-1.5 py-0 h-5 leading-5"
                            >
                              {pc.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-200">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleStartEdit(task)}
                              className="size-8 rounded-lg text-muted-foreground/40 hover:text-primary hover:bg-primary/10"
                              aria-label="编辑任务"
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(task.id)}
                              className="size-8 rounded-lg text-muted-foreground/40 hover:text-destructive hover:bg-destructive/10"
                              aria-label="删除任务"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer hint */}
        {tasks.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center text-xs text-muted-foreground/50"
          >
            数据自动保存至本地
          </motion.p>
        )}
      </main>
    </div>
  );
}
