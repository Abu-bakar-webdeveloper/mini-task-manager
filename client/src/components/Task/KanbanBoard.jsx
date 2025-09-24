import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSocket } from '../../services/socket.js';
import TaskItem from './TaskItem.jsx';
import TaskForm from './TaskForm.jsx';
import api from '../../services/api.js';

const KanbanBoard = () => {
  const { id: projectId } = useParams();
  const [tasks, setTasks] = useState({ todo: [], inprogress: [], done: [] });
  const [project, setProject] = useState(null);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const socketInstance = getSocket();
    setSocket(socketInstance);

    socketInstance.emit('joinProject', projectId);

    socketInstance.on('taskCreated', (task) => {
      setTasks(prev => ({
        ...prev,
        [task.status]: [...prev[task.status], task]
      }));
    });

    socketInstance.on('taskUpdated', (updatedTask) => {
      setTasks(prev => {
        const newTasks = { ...prev };
        Object.keys(newTasks).forEach(status => {
          newTasks[status] = newTasks[status].filter(task => task._id !== updatedTask._id);
        });
        newTasks[updatedTask.status].push(updatedTask);
        return newTasks;
      });
    });

    socketInstance.on('taskDeleted', (taskId) => {
      setTasks(prev => {
        const newTasks = { ...prev };
        Object.keys(newTasks).forEach(status => {
          newTasks[status] = newTasks[status].filter(task => task._id !== taskId);
        });
        return newTasks;
      });
    });

    fetchProjectAndTasks();

    return () => {
      socketInstance.emit('leaveProject', projectId);
      socketInstance.off('taskCreated');
      socketInstance.off('taskUpdated');
      socketInstance.off('taskDeleted');
    };
  }, [projectId]);

  const fetchProjectAndTasks = async () => {
    try {
      const response = await api.get(`/projects/${projectId}`);
      setProject(response.data.data.project);
      
      const tasksByStatus = {
        todo: response.data.data.tasks.filter(task => task.status === 'todo'),
        inprogress: response.data.data.tasks.filter(task => task.status === 'inprogress'),
        done: response.data.data.tasks.filter(task => task.status === 'done')
      };
      setTasks(tasksByStatus);
    } catch (error) {
      setError('Failed to load project data');
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task status');
    }
  };

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    await handleStatusChange(taskId, newStatus);
  };

  const columns = [
    { 
      id: 'todo', 
      title: 'To Do', 
      color: 'bg-gray-50',
      count: tasks.todo.length 
    },
    { 
      id: 'inprogress', 
      title: 'In Progress', 
      color: 'bg-blue-50',
      count: tasks.inprogress.length 
    },
    { 
      id: 'done', 
      title: 'Done', 
      color: 'bg-green-50',
      count: tasks.done.length 
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button 
            onClick={fetchProjectAndTasks}
            className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{project?.name}</h1>
          <p className="text-gray-600 mt-2">{project?.description}</p>
        </div>
        
        <TaskForm projectId={projectId} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {columns.map(column => (
            <div 
              key={column.id}
              className={`${column.color} rounded-lg p-4 min-h-[600px]`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700 text-lg">{column.title}</h3>
                <span className="bg-white px-3 py-1 rounded-full text-sm font-medium text-gray-600 shadow-sm">
                  {column.count}
                </span>
              </div>
              
              <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-[500px] pr-2">
                {tasks[column.id]?.map(task => (
                  <TaskItem 
                    key={task._id} 
                    task={task} 
                    onStatusChange={handleStatusChange}
                    onDragStart={handleDragStart}
                  />
                ))}
                
                {tasks[column.id]?.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <svg className="mx-auto h-8 w-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-sm">No tasks in this column</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KanbanBoard;