export const EDUCATIONAL_QUALIFICATION_OPTIONS = [
  'SSLC',
  'Plus Two',
  'Degree',
  'Post Graduation',
  'Diploma',
  'Other',
] as const;

export type EducationalQualificationOption = (typeof EDUCATIONAL_QUALIFICATION_OPTIONS)[number];

export const QUALIFICATION_STREAM_OPTIONS: Record<string, readonly string[]> = {
  SSLC: ['State Board (SSLC)', 'CBSE', 'ICSE', 'NIOS', 'General', 'Other'],
  'Plus Two': ['Science', 'Commerce', 'Humanities', 'Other'],
  Degree: ['BSc', 'BCom', 'BA', 'BBA', 'BCA', 'BTech', 'Other'],
  'Post Graduation': ['MSc', 'MCom', 'MA', 'MBA', 'MCA', 'MTech', 'Other'],
  Diploma: [
    'Computer Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Electronics Engineering',
    'Automobile Engineering',
    'GNM / Nursing',
    'Hotel Management & Catering',
    'Other',
  ],
};

export const COURSE_SPECIALISATION_OPTIONS: Record<string, readonly string[]> = {
  // Degree sub-specialisations
  BSc: [
    'Computer Science',
    'Nursing',
    'Physics',
    'Chemistry',
    'Mathematics',
    'Biotechnology',
    'Microbiology',
    'Psychology',
    'Other',
  ],
  BCom: [
    'Finance & Accounting',
    'Computer Applications',
    'Cooperation',
    'Taxation',
    'Logistics & Supply Chain',
    'Other',
  ],
  BA: [
    'English Literature',
    'Economics',
    'History',
    'Political Science',
    'Sociology',
    'Psychology',
    'Journalism & Mass Communication',
    'Other',
  ],
  BBA: [
    'General Management',
    'Finance',
    'Marketing',
    'Human Resources',
    'Aviation Management',
    'Logistics & Supply Chain',
    'Other',
  ],
  BCA: [
    'Computer Applications',
    'Data Science',
    'Artificial Intelligence',
    'Cyber Security',
    'Cloud Computing',
    'Other',
  ],
  BTech: [
    'Computer Science & Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical & Electronics Engineering',
    'Electronics & Communication Engineering',
    'AI & Data Science',
    'Information Technology',
    'Other',
  ],
  // Post Graduation sub-specialisations
  MSc: [
    'Computer Science',
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biotechnology',
    'Psychology',
    'Nursing',
    'Other',
  ],
  MCom: [
    'Finance',
    'Accounting & Taxation',
    'International Business',
    'Marketing',
    'Other',
  ],
  MA: [
    'English Literature',
    'Economics',
    'History',
    'Political Science',
    'Sociology',
    'Psychology',
    'Other',
  ],
  MBA: [
    'Finance',
    'Marketing',
    'Human Resources',
    'Operations Management',
    'Healthcare Management',
    'Logistics & Supply Chain',
    'International Business',
    'Other',
  ],
  MCA: [
    'Computer Applications',
    'Data Science',
    'AI & Machine Learning',
    'Cyber Security',
    'Other',
  ],
  MTech: [
    'Computer Science & Engineering',
    'VLSI & Embedded Systems',
    'Structural Engineering',
    'Thermal Engineering',
    'Power Electronics',
    'Other',
  ],
};

export interface ParsedQualificationState {
  qualDropdown: EducationalQualificationOption | '';
  customQual: string;
  streamDropdown: string;
  customStream: string;
  subDropdown: string;
  customSub: string;
}

const STANDARD_QUALS = EDUCATIONAL_QUALIFICATION_OPTIONS.filter((q) => q !== 'Other');

export function parseQualificationState(
  qualificationValue?: string | null,
  streamValue?: string | null,
): ParsedQualificationState {
  const originalQual = qualificationValue || '';
  const rawQual = originalQual.trim();
  const originalStream = streamValue || '';
  const rawStream = originalStream.trim();

  let qualDropdown: EducationalQualificationOption | '' = '';
  let customQual = '';

  if (rawQual) {
    const matchedStandard = STANDARD_QUALS.find(
      (q) => q.toLowerCase() === rawQual.toLowerCase(),
    );
    if (matchedStandard) {
      qualDropdown = matchedStandard;
    } else {
      qualDropdown = 'Other';
      customQual = rawQual.toLowerCase() === 'other' ? '' : originalQual;
    }
  }

  if (!qualDropdown || qualDropdown === 'Other') {
    return {
      qualDropdown,
      customQual,
      streamDropdown: '',
      customStream: originalStream,
      subDropdown: '',
      customSub: '',
    };
  }

  const streamOptions = QUALIFICATION_STREAM_OPTIONS[qualDropdown] || [];
  if (!rawStream) {
    return {
      qualDropdown,
      customQual,
      streamDropdown: '',
      customStream: '',
      subDropdown: '',
      customSub: '',
    };
  }

  // Degree / Post Graduation may carry "Course - Specialisation"
  if (qualDropdown === 'Degree' || qualDropdown === 'Post Graduation') {
    const separatorIdx = originalStream.indexOf(' - ');
    const basePart =
      separatorIdx >= 0 ? originalStream.slice(0, separatorIdx).trim() : rawStream;
    const rawSubPart = separatorIdx >= 0 ? originalStream.slice(separatorIdx + 3) : '';
    const subPart = rawSubPart.trim();

    const matchedCourse = streamOptions.find(
      (opt) => opt !== 'Other' && opt.toLowerCase() === basePart.toLowerCase(),
    );

    if (matchedCourse) {
      if (!subPart) {
        return {
          qualDropdown,
          customQual,
          streamDropdown: matchedCourse,
          customStream: '',
          subDropdown: '',
          customSub: '',
        };
      }
      const subOptions = COURSE_SPECIALISATION_OPTIONS[matchedCourse] || [];
      const matchedSub = subOptions.find(
        (opt) => opt !== 'Other' && opt.toLowerCase() === subPart.toLowerCase(),
      );
      if (matchedSub) {
        return {
          qualDropdown,
          customQual,
          streamDropdown: matchedCourse,
          customStream: '',
          subDropdown: matchedSub,
          customSub: '',
        };
      }
      return {
        qualDropdown,
        customQual,
        streamDropdown: matchedCourse,
        customStream: '',
        subDropdown: 'Other',
        customSub: subPart.toLowerCase() === 'other' ? '' : rawSubPart,
      };
    }

    return {
      qualDropdown,
      customQual,
      streamDropdown: 'Other',
      customStream: rawStream.toLowerCase() === 'other' ? '' : originalStream,
      subDropdown: '',
      customSub: '',
    };
  }

  const matchedStream = streamOptions.find(
    (opt) => opt !== 'Other' && opt.toLowerCase() === rawStream.toLowerCase(),
  );
  if (matchedStream) {
    return {
      qualDropdown,
      customQual,
      streamDropdown: matchedStream,
      customStream: '',
      subDropdown: '',
      customSub: '',
    };
  }

  return {
    qualDropdown,
    customQual,
    streamDropdown: 'Other',
    customStream: rawStream.toLowerCase() === 'other' ? '' : originalStream,
    subDropdown: '',
    customSub: '',
  };
}
