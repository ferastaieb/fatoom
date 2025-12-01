'use server'

import { supabaseAdmin } from '@/lib/supabaseAdmin'

export async function redeemVoucherAction(userId: string, code: string) {
    try {
        // 1. Validate Voucher
        const { data: voucher, error: voucherError } = await supabaseAdmin
            .from('vouchers')
            .select('id, amount, is_used')
            .eq('code', code)
            .single()

        if (voucherError || !voucher) {
            return { success: false, error: 'Invalid voucher code' }
        }

        if (voucher.is_used) {
            return { success: false, error: 'Voucher already used' }
        }

        // 2. Mark Voucher as Used
        const { error: updateError } = await supabaseAdmin
            .from('vouchers')
            .update({
                is_used: true,
                used_by: userId,
                used_at: new Date().toISOString()
            })
            .eq('id', voucher.id)

        if (updateError) {
            return { success: false, error: 'Failed to redeem voucher' }
        }

        // 3. Add Funds to User Wallet
        // First get current balance to ensure atomic-like update
        const { data: user, error: userError } = await supabaseAdmin
            .from('users')
            .select('wallet_balance')
            .eq('id', userId)
            .single()

        if (userError) {
            return { success: false, error: 'User not found' }
        }

        const newBalance = (user.wallet_balance || 0) + voucher.amount

        const { error: balanceError } = await supabaseAdmin
            .from('users')
            .update({ wallet_balance: newBalance })
            .eq('id', userId)

        if (balanceError) {
            // CRITICAL: In a real app, we'd need a transaction here to rollback voucher usage
            console.error('Failed to update balance', balanceError)
            return { success: false, error: 'Failed to update wallet balance' }
        }

        return { success: true, message: `Successfully added ${voucher.amount} coins`, newBalance }

    } catch (error: any) {
        console.error('Redeem Action Error:', error)
        return { success: false, error: error.message }
    }
}

export async function buyGameAction(userId: string, gameId: string) {
    try {
        // 1. Check if already purchased
        const { data: existingPurchase } = await supabaseAdmin
            .from('purchases')
            .select('id')
            .eq('student_id', userId)
            .eq('game_id', gameId)
            .single()

        if (existingPurchase) {
            return { success: false, error: 'Game already purchased' }
        }

        // 2. Get Game Price
        const { data: game, error: gameError } = await supabaseAdmin
            .from('games')
            .select('price, title')
            .eq('id', gameId)
            .single()

        if (gameError || !game) {
            return { success: false, error: 'Game not found' }
        }

        // 3. Get User Balance
        const { data: user, error: userError } = await supabaseAdmin
            .from('users')
            .select('wallet_balance')
            .eq('id', userId)
            .single()

        if (userError || !user) {
            return { success: false, error: 'User not found' }
        }

        if (user.wallet_balance < game.price) {
            return { success: false, error: 'Insufficient funds' }
        }

        // 4. Deduct Balance
        const newBalance = user.wallet_balance - game.price
        const { error: balanceError } = await supabaseAdmin
            .from('users')
            .update({ wallet_balance: newBalance })
            .eq('id', userId)

        if (balanceError) {
            return { success: false, error: 'Failed to update balance' }
        }

        // 5. Record Purchase
        const { error: purchaseError } = await supabaseAdmin
            .from('purchases')
            .insert({
                student_id: userId,
                game_id: gameId,
                price: game.price
            })

        if (purchaseError) {
            // CRITICAL: Rollback balance deduction needed here in real app
            console.error('Purchase Error:', purchaseError)
            return { success: false, error: 'Failed to record purchase' }
        }

        return { success: true, message: `Purchased ${game.title}`, newBalance }

    } catch (error: any) {
        console.error('Buy Game Action Error:', error)
        return { success: false, error: error.message }
    }
}

export async function joinClassAction(userId: string, classId: string) {
    try {
        const { error } = await supabaseAdmin
            .from('users')
            .update({ class_id: classId })
            .eq('id', userId)

        if (error) {
            console.error('Join Class Error:', error)
            return { success: false, error: 'Failed to join class' }
        }

        return { success: true, message: 'Class assigned successfully' }
    } catch (error: any) {
        console.error('Join Class Action Error:', error)
        return { success: false, error: error.message }
    }
}
