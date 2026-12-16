migrate((app) => {
	// 1. Update rules for the system 'users' collection to enable creation by authenticated users (invitations)
	const usersCollection = app.findCollectionByNameOrId('users')
	usersCollection.listRule = '@request.auth.id != ""'
	usersCollection.viewRule = '@request.auth.id != ""'
	usersCollection.createRule = '@request.auth.id != ""'
	app.save(usersCollection)

	// 2. Create 'lists' collection
	const listsCollection = new Collection({
		name: 'lists',
		type: 'base',
		listRule: 'owner = @request.auth.id || shared_with.id ?= @request.auth.id',
		viewRule: 'owner = @request.auth.id || shared_with.id ?= @request.auth.id',
		createRule: 'owner = @request.auth.id',
		updateRule: 'owner = @request.auth.id || shared_with.id ?= @request.auth.id',
		deleteRule: 'owner = @request.auth.id',
		fields: [
			{
				name: 'name',
				type: 'text',
				required: true
			},
			{
				name: 'owner',
				type: 'relation',
				required: true,
				collectionId: usersCollection.id,
				cascadeDelete: true,
				minSelect: 0,
				maxSelect: 1
			},
			{
				name: 'shared_with',
				type: 'relation',
				required: false,
				collectionId: usersCollection.id,
				cascadeDelete: false,
				minSelect: 0,
				maxSelect: 999
			}
		]
	})
	app.save(listsCollection)

	// 3. Create 'items' collection
	const itemsCollection = new Collection({
		name: 'items',
		type: 'base',
		listRule: 'list.owner = @request.auth.id || list.shared_with.id ?= @request.auth.id',
		viewRule: 'list.owner = @request.auth.id || list.shared_with.id ?= @request.auth.id',
		createRule: '@request.auth.id != ""',
		updateRule: 'list.owner = @request.auth.id || list.shared_with.id ?= @request.auth.id',
		deleteRule: 'list.owner = @request.auth.id || list.shared_with.id ?= @request.auth.id',
		fields: [
			{
				name: 'list',
				type: 'relation',
				required: true,
				collectionId: listsCollection.id,
				cascadeDelete: true,
				minSelect: 0,
				maxSelect: 1
			},
			{
				name: 'name',
				type: 'text',
				required: true
			},
			{
				name: 'quantity',
				type: 'number',
				required: true,
				min: 1,
				max: null,
				onlyInt: true
			},
			{
				name: 'details',
				type: 'text',
				required: false
			},
			{
				name: 'bought',
				type: 'bool',
				required: false
			}
		]
	})
	app.save(itemsCollection)
})
