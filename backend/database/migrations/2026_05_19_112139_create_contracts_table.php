    <?php

    use Illuminate\Database\Migrations\Migration;
    use Illuminate\Database\Schema\Blueprint;
    use Illuminate\Support\Facades\Schema;

    return new class extends Migration
    {
        /**
         * Run the migrations.
         */
        public function up(): void
        {
            Schema::create('contracts', function (Blueprint $table) {

                $table->id();

                $table->foreignId('vendor_id')->constrained();

                $table->string('contract_number');

                $table->string('object_type');

                $table->integer('quantity');

                $table->decimal('price', 12, 2);

                $table->enum('payment_type', [
                    'cash',
                    'top'
                ]);

                $table->integer('top_days')->nullable();

                $table->text('return_policy');

                $table->date('start_date');

                $table->date('end_date');

                $table->timestamps();
            });
        }

        /**
         * Reverse the migrations.
         */
        public function down(): void
        {
            Schema::dropIfExists('contracts');
        }
    };
