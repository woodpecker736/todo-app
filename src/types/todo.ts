// EXPORTS: ITask

export interface ITask {
  /** 唯一标识，使用时间戳生成 */
  id: string;
  /** 任务内容 */
  content: string;
  /** 是否已完成 */
  completed: boolean;
  /** 创建时间 */
  createdAt: string;
}
