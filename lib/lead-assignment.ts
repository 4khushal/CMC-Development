/**
 * Lead Assignment Logic based on State/Province Code
 * Automatically assigns leads to specific users based on their state
 */

export interface LeadAssignment {
  assignedTo: string
  assignmentReason: string
}

/**
 * State to User mapping for Lead assignment
 */
const STATE_ASSIGNMENTS: Record<string, string> = {
  // Mina Farag - Northeast and Midwest states
  'CT': 'Mina Farag',
  'DE': 'Mina Farag',
  'DC': 'Mina Farag',
  'IL': 'Mina Farag',
  'IN': 'Mina Farag',
  'IA': 'Mina Farag',
  'KY': 'Mina Farag',
  'ME': 'Mina Farag',
  'MD': 'Mina Farag',
  'MA': 'Mina Farag',
  'MI': 'Mina Farag',
  'MN': 'Mina Farag',
  'MO': 'Mina Farag',
  'NH': 'Mina Farag',
  'NJ': 'Mina Farag',
  'NY': 'Mina Farag',
  'OH': 'Mina Farag',
  'PA': 'Mina Farag',
  'RI': 'Mina Farag',
  'VT': 'Mina Farag',
  'VA': 'Mina Farag',
  'WV': 'Mina Farag',
  'WI': 'Mina Farag',

  // Brandon McCormick - Western and Mountain states
  'AK': 'Brandon McCormick',
  'AZ': 'Brandon McCormick',
  'CO': 'Brandon McCormick',
  'ID': 'Brandon McCormick',
  'KS': 'Brandon McCormick',
  'MT': 'Brandon McCormick',
  'NE': 'Brandon McCormick',
  'NV': 'Brandon McCormick',
  'NM': 'Brandon McCormick',
  'ND': 'Brandon McCormick',
  'OR': 'Brandon McCormick',
  'SD': 'Brandon McCormick',
  'UT': 'Brandon McCormick',
  'WA': 'Brandon McCormick',
  'WY': 'Brandon McCormick',

  // Andrea Mclean - Southern states
  'AL': 'Andrea Mclean',
  'FL': 'Andrea Mclean',
  'GA': 'Andrea Mclean',
  'LA': 'Andrea Mclean',
  'MS': 'Andrea Mclean',
  'NC': 'Andrea Mclean',
  'OK': 'Andrea Mclean',
  'SC': 'Andrea Mclean',
  'TN': 'Andrea Mclean',
  'TX': 'Andrea Mclean',

  // Troy G - California and Hawaii
  'CA': 'Troy G',
  'HI': 'Troy G',
}

/**
 * Default assignment when state is null or not found
 */
const DEFAULT_ASSIGNMENT = 'Default'

/**
 * Determines the appropriate user assignment for a lead based on state
 * @param state - The state/province code (e.g., 'CA', 'NY', 'TX')
 * @returns LeadAssignment object with assignedTo and assignmentReason
 */
export function getLeadAssignment(state: string | null | undefined): LeadAssignment {
  // Handle null, undefined, or empty state
  if (!state || state.trim() === '') {
    return {
      assignedTo: DEFAULT_ASSIGNMENT,
      assignmentReason: 'No state provided - assigned to default'
    }
  }

  // Normalize state code (uppercase, trim whitespace)
  const normalizedState = state.trim().toUpperCase()

  // Check if state exists in our mapping
  const assignedUser = STATE_ASSIGNMENTS[normalizedState]

  if (assignedUser) {
    return {
      assignedTo: assignedUser,
      assignmentReason: `State '${normalizedState}' assigned to ${assignedUser}`
    }
  }

  // State not found in mapping - assign to default
  return {
    assignedTo: DEFAULT_ASSIGNMENT,
    assignmentReason: `State '${normalizedState}' not found in mapping - assigned to default`
  }
}

/**
 * Gets all available state assignments for reference
 * @returns Object with state codes as keys and assigned users as values
 */
export function getAllStateAssignments(): Record<string, string> {
  return { ...STATE_ASSIGNMENTS }
}

/**
 * Gets the assigned user for a specific state
 * @param state - The state code to look up
 * @returns The assigned user or null if not found
 */
export function getAssignedUserForState(state: string): string | null {
  const normalizedState = state.trim().toUpperCase()
  return STATE_ASSIGNMENTS[normalizedState] || null
}

/**
 * Gets all states assigned to a specific user
 * @param user - The user name to look up
 * @returns Array of state codes assigned to the user
 */
export function getStatesForUser(user: string): string[] {
  return Object.entries(STATE_ASSIGNMENTS)
    .filter(([_, assignedUser]) => assignedUser === user)
    .map(([state, _]) => state)
}

/**
 * Validates if a state code is supported
 * @param state - The state code to validate
 * @returns True if the state is in our mapping, false otherwise
 */
export function isStateSupported(state: string): boolean {
  const normalizedState = state.trim().toUpperCase()
  return normalizedState in STATE_ASSIGNMENTS
}
