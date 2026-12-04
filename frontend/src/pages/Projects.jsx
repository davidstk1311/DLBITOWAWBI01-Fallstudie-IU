import React, { useEffect, useState } from 'react';
import { getProjects, createProject, deleteProject, changeProjectArchive } from '../services/projectService';
import {getUsers} from '../services/userService';
import { useNavigate } from 'react-router-dom';

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [showArchived, setShowArchived] = useState(false);

    const userRole = localStorage.getItem('role');
    const isProjectManager = userRole === 'project_manager_role';
    const navigate = useNavigate();

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const data = await getProjects();
            setProjects(data);

            if(isProjectManager){
                const userData = await getUsers();
                setUsers(userData);
            }
        } catch (error) {
            setError('Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    const filterProjects = projects.filter(
        (project) => project.isArchived == showArchived
    )

    const handleChangeArchive = async (id) => {
            await changeProjectArchive(id);
            fetchProjects();
    }

    useEffect(() => {
        fetchProjects();
    }, []);


    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (!title) return;

        try {
            await createProject({ title, description, assignedUserIds: selectedUserIds });
            setTitle('');
            setDescription('');
            fetchProjects();
        } catch (error) {
            setError('Fehler beim Erstellen des Projekts');
        }
    };

    const handleDeleteProject = async (id) => {
        try {
            await deleteProject(id);
            fetchProjects();
        } catch (error) {
            setError('Fehler beim Entfernen des Projekts');
        }
    };

    
    return (
        <div style={{ padding: '15px', margin: '15px' }}>
            <h2>Projektmanagement</h2>
            <button
                onClick={() => navigate('/login')}
                style={{backgroundColor: 'orange', color: 'black'}}
                >
                    Zurück zum Login...
                    </button>
        {isProjectManager && (<form onSubmit={handleCreateProject}>
                <div style={{ margin: '20px' }}>
                    <h3 style={{alignment: 'center'}}>Name: </h3>
                    <input
                        type='text'
                        placeholder='Projektnamen eingeben...'
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>
                <div>
                     <h3 style={{alignment: 'center'}}>Beschreibung: </h3>
                     <textarea
                        placeholder='Gebe eine prägnante Beschreribung ein...'
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        />
                </div>

                <div style={{margin: '15px'}}>
                    <label style={{display: 'block'}}>
                        <strong>Mitarbeiter zuweisen!</strong>
                    </label>
                    <select
                        multiple
                        value={selectedUserIds}
                        onChange={(e) => {
                            const options = Array.from(e.target.selectedOptions, opt => Number(opt.value));
                            setSelectedUserIds(options);
                        }}
                        style={{width: '80%'}}
                        >
                            {users.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.username} ({u.userRole})
                                </option>
                            ))}
                    </select>
                </div>

                <button
                    type='submit'
                    style={{color: 'blue', width: '30%'}}
                    >
                        Projekt erstellen
                    </button>
            </form>)}
            
            <div style={{margin: '20px'}}>
                <button
                    type='button'
                    onClick={() => setShowArchived(false)}
                    style={{backgroundColor: 'green'}}
                    >
                        Aktive Projekte
                    </button>
                <button
                    type='button'
                    onClick={() => setShowArchived(true)}
                    style={{backgroundColor: 'yellow',
                            color: 'black'
                    }}
                    >
                        Archivierte Projekte
                        </button>
            </div>

            {loading ? (
                <p>Lade Projekte...</p>
            ) : filterProjects.length === 0 ? (
                <p>Noch keine Projekte verfügbar</p>
            ) : (
                <ul style={{ margin: '10px', listStyle: 'none' }}>
                    <p>Noch keine {showArchived ? 'archivierten' : 'aktivierten'} Projekte vorhanden.</p>
                    {filterProjects.map((project) => (
                        <li
                            key={project.id}
                            style={{
                                padding: '15px',
                                color: 'blue',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                        >
                            <div>
                                <h4 style={{ font: 'italic' }}>{project.title}</h4>
                                <p style={{margin: '10px'}}>{project.description}</p>
                            </div>
                        {isProjectManager && 
                        (
                            <button onClick={() => handleDeleteProject(project.id)} style={{color: 'red'}}>
                                Löschen
                                </button>
                        )}
                        {isProjectManager &&
                        (
                            <div id="Buttons">
                                <button
                                    onClick={() => handleChangeArchive(project.id)}
                                    style={{backgroundColor: 'black'}}
                                    >{project.showArchived ? 'Wiederherstellen' : 'Archivieren'}</button>
                                <button
                                    onClick={() => handleDeleteProject(project.id)}
                                    style={{backgroundColor: 'red'}}>Löschen</button>
                            </div>
                        )}
                        </li>
                    ))}
                        </ul>
            )}
        </div>
    );
};

export default Projects;