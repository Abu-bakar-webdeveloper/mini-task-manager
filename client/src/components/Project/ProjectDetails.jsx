import React from 'react';
import { useParams } from 'react-router-dom';
import KanbanBoard from '../Task/KanbanBoard.jsx';

const ProjectDetails = () => {
  const { id } = useParams();

  return (
    <div>
      <KanbanBoard projectId={id} />
    </div>
  );
};

export default ProjectDetails;