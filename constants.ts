import { FileSystemState } from './types';

export const INITIAL_FILE_SYSTEM: FileSystemState = {
  files: {
    'root': { id: 'root', name: 'Desktop', type: 'folder', parentId: null, createdAt: Date.now() },
    
    // --- CS101 Files ---
    'cs101-1': { 
      id: 'cs101-1', 
      name: 'cs101_syllabus.pdf', 
      type: 'file', 
      parentId: 'root', 
      content: 'CS101: Introduction to Computer Science\nProfessor: Dr. Alan Turing\n\nCourse Overview: This course covers variables, loops, and basic data structures.',
      createdAt: Date.now() 
    },
    'cs101-2': { 
      id: 'cs101-2', 
      name: 'python_lab_1.py', 
      type: 'file', 
      parentId: 'root', 
      content: 'def main():\n  print("Hello World")\n\n# TODO: Implement fibonacci sequence',
      createdAt: Date.now() 
    },
    'cs101-3': { 
      id: 'cs101-3', 
      name: 'binary_tree_diagram.png', 
      type: 'file', 
      parentId: 'root', 
      content: '[Binary Image: Tree Data Structure Diagram]',
      createdAt: Date.now() 
    },

    // --- Math 202 Files ---
    'math-1': { 
      id: 'math-1', 
      name: 'calc_homework_3.tex', 
      type: 'file', 
      parentId: 'root', 
      content: '\\section{Calculus II}\nFind the integral of f(x) = x^2 * e^x.\nShow all work for partial credit.',
      createdAt: Date.now() 
    },
    'math-2': { 
      id: 'math-2', 
      name: 'study_guide_midterm_math.txt', 
      type: 'file', 
      parentId: 'root', 
      content: 'Math 202 Midterm Topics:\n- Integration by Parts\n- Taylor Series\n- Polar Coordinates',
      createdAt: Date.now() 
    },

    // --- History 300 Files ---
    'hist-1': { 
      id: 'hist-1', 
      name: 'french_rev_essay_draft.docx', 
      type: 'file', 
      parentId: 'root', 
      content: 'Title: The Impact of the Guillotine\nCourse: HIST 300\n\nThe Reign of Terror was a period of the French Revolution when...',
      createdAt: Date.now() 
    },
    'hist-2': { 
      id: 'hist-2', 
      name: 'reading_list_week4.pdf', 
      type: 'file', 
      parentId: 'root', 
      content: 'History 300 Required Readings:\n1. Reflections on the Revolution in France - Burke\n2. The Rights of Man - Paine',
      createdAt: Date.now() 
    },

    // --- Personal / Random / Career ---
    'intern-1': { 
      id: 'intern-1', 
      name: 'google_internship_offer.pdf', 
      type: 'file', 
      parentId: 'root', 
      content: 'Dear Student,\n\nWe are pleased to offer you a Software Engineering Internship for Summer 2024.',
      createdAt: Date.now() 
    },
    'resume': { 
      id: 'resume', 
      name: 'my_resume_v4_final.pdf', 
      type: 'file', 
      parentId: 'root', 
      content: 'Education: University of Technology\nGPA: 3.8\nSkills: React, TypeScript, Python',
      createdAt: Date.now() 
    },
    'vacation-1': { 
      id: 'vacation-1', 
      name: 'spring_break_cancun.jpg', 
      type: 'file', 
      parentId: 'root', 
      content: '[Image Data: Beach photo]',
      createdAt: Date.now() 
    },
    'finance-1': { 
      id: 'finance-1', 
      name: 'tuition_invoice_spring.pdf', 
      type: 'file', 
      parentId: 'root', 
      content: 'University Bursar Office\nAmount Due: $15,000\nTerm: Spring 2024',
      createdAt: Date.now() 
    },
    'misc-1': { 
      id: 'misc-1', 
      name: 'grocery_list.txt', 
      type: 'file', 
      parentId: 'root', 
      content: '- Ramen noodles\n- Energy drinks\n- Coffee\n- Frozen pizza',
      createdAt: Date.now() 
    },
  }
};

export const WALLPAPER_URL = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=2564&auto=format&fit=crop"; // Changed to a nice landscape
