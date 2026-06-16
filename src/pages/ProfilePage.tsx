import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ProfileView } from '../components/profile/ProfileView';
import { ProfileEdit } from '../components/profile/ProfileEdit';
import { Modal } from '../components/ui/Modal';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">
          Você precisa estar logado para ver o perfil
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-4xl mx-auto bg-[#020617] rounded-lg p-6">
        <ProfileView
          userId={user.id}
          onEdit={() => setIsEditing(true)}
          onVideoClick={(videoId) => console.log('Video clicked:', videoId)}
        />
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Editar Perfil"
      >
        <ProfileEdit onClose={() => setIsEditing(false)} />
      </Modal>
    </>
  );
};
