# Limitless Healthcare Portal

A modern healthcare portal system with patient questionnaire submission, automated risk assessment, and doctor review dashboard.

## Features

### Patient Portal (`/patient`)
- Comprehensive health and performance questionnaire
- Multi-step form with various question types (yes/no, scale, text, multiple choice)
- Automated risk assessment with 70% low-risk threshold for auto-approval
- Real-time submission status and results

### Doctor Dashboard (`/doctor`)
- State-based filtering for patient questionnaires
- Two-tab interface: Auto-approved vs Needs Review
- Detailed patient information and questionnaire responses
- Risk score visualization and approval/rejection actions

### Risk Assessment Logic
- Questions categorized as "low_risk" or "high_risk"
- Auto-approval when ≥70% of responses are low-risk
- Manual doctor review for high-risk cases
- Comprehensive risk scoring system

## Tech Stack

- **Frontend**: Next.js 14+ with TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Convex (real-time database)
- **State Management**: Convex React hooks

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Convex
1. Create a Convex account at [convex.dev](https://convex.dev)
2. Create a new project
3. Copy your deployment URL
4. Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_CONVEX_URL=your-convex-deployment-url-here
```

### 3. Initialize Convex
```bash
npx convex dev
```

### 4. Seed the Database
Run the seed function to populate questions:
```bash
npx convex run questionnaires:seedQuestions
```

### 5. Start Development Server
```bash
npm run dev
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── patient/           # Patient portal
│   ├── doctor/            # Doctor dashboard
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── QuestionnaireForm.tsx
│   ├── DoctorTabs.tsx
│   └── ConvexClientProvider.tsx
├── convex/               # Convex backend
│   ├── schema.ts         # Database schema
│   └── questionnaires.ts  # Queries and mutations
├── lib/                  # Utility functions
│   └── riskCalculator.ts  # Risk assessment logic
└── public/               # Static assets
```

## Database Schema

### Patients
- `name`: string
- `email`: string
- `state`: string
- `submissionDate`: number

### Questionnaires
- `patientId`: reference to patients
- `responses`: array of question responses
- `riskScore`: number (0-100)
- `status`: "auto_approved" | "needs_review"
- `createdAt`: number

### Questions
- `text`: string
- `category`: "low_risk" | "high_risk"
- `type`: string (yes_no, number, scale, text, multiple_choice)

## Usage

### For Patients
1. Navigate to `/patient`
2. Fill out personal information
3. Complete the health questionnaire
4. Submit and receive instant risk assessment
5. Get approval status (auto-approved or pending review)

### For Doctors
1. Navigate to `/doctor`
2. Select a state to filter patients
3. Review questionnaires in "Needs Review" tab
4. Approve or reject submissions
5. View auto-approved cases in the second tab

## Risk Assessment Algorithm

The system automatically categorizes questions and responses:
- **High-risk indicators**: Allergies, medications, adverse reactions, chronic conditions
- **Low-risk indicators**: General fitness goals, exercise habits, stress levels, dietary preferences

Auto-approval occurs when ≥70% of responses are categorized as low-risk.

## Future Enhancements

- User authentication and login system
- Email notifications for status updates
- Prescription management
- Advanced analytics and reporting
- Mobile app integration

## Development

### Adding New Questions
1. Update the `seedQuestions` function in `convex/questionnaires.ts`
2. Add appropriate categorization logic in `lib/riskCalculator.ts`
3. Redeploy the seed function

### Customizing Risk Logic
Modify the `categorizeResponse` function in `lib/riskCalculator.ts` to adjust how responses are classified.

## License

This project is for demonstration purposes.