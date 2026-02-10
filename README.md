# PitchFlow: B2B Pitch Deck Creator

A professional tool built to help you create, manage, and present B2B pitch presentations for mid-size companies.

## Features
- **Dashboard**: View and manage all your pitch decks.
- **Structured Editor**: Add slides using B2B-specific templates (Problem, Solution, Value Prop, Testimonials).
- **Presentation Mode**: A distraction-free, full-screen view designed for live presentations and video recording.
- **Keyboard Navigation**: Use Arrow Keys or Space to navigate slides in presentation mode.

## How to Execute the Project

### 1. Start the Application
The application is already running in your Replit workspace. If you need to start it manually:
```bash
npm run dev
```
Wait for the "Start application" workflow to show a green status.

### 2. Access the App
Click the **Web View** tab or the "Open in new tab" icon in Replit to see the interface.

## Step-by-Step Guide: What to do

### Example Scenario: Creating a CRM Pitch
1. **Create Deck**: Click "New Deck" and enter "SmartCRM for Mid-Size Firms".
2. **Add Intro Slide**: Title: "SmartCRM", Presenter: "Your Name".
3. **Add Problem Slide**: Describe the pain points (e.g., "Disconnected sales data", "Lost leads").
4. **Add Value Prop**: Quantify the benefit (e.g., "Increase sales efficiency by 40%").
5. **Add Testimony**: Add a success story from a fictional client.
6. **Present & Record**:
   - Click the **"Present"** button on your deck.
   - Use a screen recorder (like Loom or Zoom).
   - Turn your camera on.
   - Go through your slides while explaining your business value.

## Project Structure
- `shared/schema.ts`: Database models for Decks and Slides.
- `server/routes.ts`: API endpoints and sample data seeding.
- `client/src/pages/`: Frontend pages (Home, Editor, Presentation).
