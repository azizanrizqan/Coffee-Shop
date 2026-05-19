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
            Schema::create('transactions', function (Blueprint $table) {

            $table->id();

            $table->foreignId('customer_id')
                ->nullable()
                ->constrained();

            $table->string('invoice_number');

            $table->dateTime('transaction_date');

            $table->decimal('total', 12, 2);

            $table->decimal('paid', 12, 2);

            $table->decimal('change', 12, 2);

            $table->enum('payment_method', [
                'cash',
                'debit',
                'credit',
                'digital'
            ]);

            $table->timestamps();
        });
        }

        /**
         * Reverse the migrations.
         */
        public function down(): void
        {
            Schema::dropIfExists('transactions');
        }
    };
