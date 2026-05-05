<?php

namespace Database\Seeders;

use App\Models\HealthInfo;
use App\Models\User;
use Illuminate\Database\Seeder;

class HealthInfoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('type', 'admin')->first();

        if (!$admin) {
            return;
        }

        $healthInfos = [
            [
                'title' => 'Common Cold: Symptoms and Home Remedies',
                'category' => 'illness',
                'content' => 'The common cold is a viral infection that affects the upper respiratory tract. It typically presents with a runny nose, cough, sore throat, and sneezing. Most colds are harmless and clear up within 7-10 days. Stay hydrated, rest, and use over-the-counter medications to manage symptoms. Seek medical attention if symptoms persist beyond 2 weeks.',
                'metadata' => json_encode([
                    'symptoms' => ['runny nose', 'cough', 'sore throat', 'sneezing', 'mild fever'],
                    'tags' => ['viral', 'respiratory', 'common'],
                    'severity' => 'low',
                    'duration' => '7-10 days'
                ]),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Type 2 Diabetes: Prevention and Management',
                'category' => 'prevention',
                'content' => 'Type 2 diabetes is a chronic condition affecting blood sugar levels. Prevention includes maintaining a healthy weight, regular exercise, balanced diet, and stress management. Early detection through regular checkups is crucial. Lifestyle modifications can prevent or delay the onset of diabetes. Consult your healthcare provider for personalized guidance.',
                'metadata' => json_encode([
                    'symptoms' => ['increased thirst', 'frequent urination', 'fatigue', 'blurred vision'],
                    'tags' => ['metabolic', 'chronic', 'preventable'],
                    'severity' => 'medium',
                    'risk_factors' => ['family history', 'obesity', 'sedentary lifestyle']
                ]),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Headache Relief: Natural Remedies',
                'category' => 'remedy',
                'content' => 'Headaches can be triggered by stress, dehydration, or lack of sleep. Natural remedies include staying hydrated, resting in a quiet dark room, applying warm/cold compress, and deep breathing exercises. Ginger tea and peppermint oil may also help. If headaches are frequent or severe, consult a healthcare provider to rule out underlying conditions.',
                'metadata' => json_encode([
                    'symptoms' => ['throbbing pain', 'sensitivity to light', 'nausea'],
                    'tags' => ['pain relief', 'natural', 'home remedy'],
                    'severity' => 'low',
                    'duration' => '30 minutes to several hours'
                ]),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Hypertension: Detection and Lifestyle Changes',
                'category' => 'prevention',
                'content' => 'High blood pressure (hypertension) often has no symptoms but can lead to serious complications. Prevention involves reducing salt intake, regular exercise, stress reduction, and weight management. Monitor your blood pressure regularly, especially if you have risk factors. Medication may be necessary - consult your doctor for personalized treatment.',
                'metadata' => json_encode([
                    'symptoms' => ['usually asymptomatic', 'occasional headaches', 'shortness of breath'],
                    'tags' => ['cardiovascular', 'chronic', 'preventable'],
                    'severity' => 'medium',
                    'normal_range' => '< 120/80 mmHg'
                ]),
                'created_by' => $admin->id,
            ],
            [
                'title' => 'Cough and Fever: When to Seek Medical Care',
                'category' => 'illness',
                'content' => 'Persistent cough and fever can indicate various conditions from common colds to more serious infections. For mild cases, rest, fluids, and over-the-counter medication help. Seek immediate medical attention if fever exceeds 39°C, cough lasts more than 2 weeks, or you have difficulty breathing. Do not self-medicate without proper diagnosis.',
                'metadata' => json_encode([
                    'symptoms' => ['dry or productive cough', 'fever', 'fatigue', 'body aches'],
                    'tags' => ['respiratory', 'infection', 'urgent care'],
                    'severity' => 'medium',
                    'urgent_signs' => ['difficulty breathing', 'chest pain', 'high fever']
                ]),
                'created_by' => $admin->id,
            ],
        ];

        foreach ($healthInfos as $info) {
            HealthInfo::updateOrCreate(
                ['title' => $info['title']],
                $info
            );
        }
    }
}
